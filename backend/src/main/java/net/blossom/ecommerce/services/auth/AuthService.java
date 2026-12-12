package net.blossom.ecommerce.services.auth;

import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.models.user.Customer;
import net.blossom.ecommerce.models.user.User;
import net.blossom.ecommerce.payloads.auth.request.LoginRequest;
import net.blossom.ecommerce.payloads.auth.request.RegisterRequest;
import net.blossom.ecommerce.payloads.auth.response.AuthResponse;
import net.blossom.ecommerce.payloads.auth.response.UserResponse;
import net.blossom.ecommerce.repositories.user.UserRepository;
import net.blossom.ecommerce.validator.auth.LoginValidator;
import net.blossom.ecommerce.validator.auth.RegisterValidator;

/**
 * Registration, login and profile of the signed-in user.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Service
public class AuthService {

    /** Persistence of users. */
    private final UserRepository userRepository;

    /** Hashes and checks passwords. */
    private final PasswordEncoder passwordEncoder;

    /** Issues access tokens. */
    private final JwtService jwtService;

    /** Validates registrations. */
    private final RegisterValidator registerValidator;

    /** Validates login credentials. */
    private final LoginValidator loginValidator;

    /** Source of the catalog messages. */
    private final MessageSource messageSource;

    /** Hash checked when the email is unknown, so both failures take the same time. */
    private final String unknownUserHash;

    /**
     * Creates the service.
     *
     * @param userRepository persistence of users.
     * @param passwordEncoder hashes and checks passwords.
     * @param jwtService issues access tokens.
     * @param registerValidator validates registrations.
     * @param loginValidator validates login credentials.
     * @param messageSource source of the catalog messages.
     */
    public AuthService(final UserRepository userRepository, final PasswordEncoder passwordEncoder,
            final JwtService jwtService, final RegisterValidator registerValidator,
            final LoginValidator loginValidator, final MessageSource messageSource) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.registerValidator = registerValidator;
        this.loginValidator = loginValidator;
        this.messageSource = messageSource;
        this.unknownUserHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

    /**
     * Creates a customer account and signs it in.
     *
     * @param request registration data.
     * @return the session of the new customer.
     * @throws ResponseStatusException 400 if the data is invalid, 409 if the email is already registered.
     */
    @Transactional
    public AuthResponse register(final RegisterRequest request) {
        registerValidator.validateOrThrow(request);

        final String email = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw emailTaken();
        }

        final Customer customer = Customer.builder()
                .email(email)
                .fullName(request.fullName().trim())
                .passwordHash(passwordEncoder.encode(request.password()))
                .build();
        try {
            userRepository.saveAndFlush(customer);
        } catch (DataIntegrityViolationException exception) {
            // Another request registered the same email between the check and the insert.
            throw emailTaken();
        }
        return session(customer);
    }

    /**
     * Signs a user in.
     *
     * @param request login credentials.
     * @return the session of the user.
     * @throws ResponseStatusException 400 if the credentials are malformed, 401 if they are wrong.
     */
    @Transactional(readOnly = true)
    public AuthResponse login(final LoginRequest request) {
        loginValidator.validateOrThrow(request);

        final Optional<User> user = userRepository.findByEmailIgnoreCase(normalizeEmail(request.email()));
        // Always run BCrypt, so the response time does not reveal whether the email is registered.
        final String hash = user.map(User::getPasswordHash).orElse(unknownUserHash);
        final boolean matches = passwordEncoder.matches(request.password(), hash);
        if (user.isEmpty() || !matches) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, message("auth.invalid-credentials"));
        }
        return session(user.get());
    }

    /**
     * Returns the profile of the signed-in user.
     *
     * @param principal identity of the access token.
     * @return the current profile.
     * @throws ResponseStatusException 401 if the user no longer exists.
     */
    @Transactional(readOnly = true)
    public UserResponse me(final AuthenticatedUser principal) {
        return userRepository.findById(principal.id())
                .map(UserResponse::of)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, message("auth.unauthorized")));
    }

    /**
     * Issues the session of a user.
     *
     * @param user signed-in user.
     * @return token, expiry and profile.
     */
    private AuthResponse session(final User user) {
        final JwtService.IssuedToken issued = jwtService.issue(user);
        return new AuthResponse(issued.token(), issued.expiresAt(), UserResponse.of(user));
    }

    /**
     * Normalises an email to the stored form.
     *
     * @param email email as typed.
     * @return the trimmed, lower-case email.
     */
    private static String normalizeEmail(final String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    /**
     * Builds the error of a duplicated email.
     *
     * @return a 409 error.
     */
    private ResponseStatusException emailTaken() {
        return new ResponseStatusException(HttpStatus.CONFLICT, message("auth.email-taken"));
    }

    /**
     * Resolves a catalog message for the current locale.
     *
     * @param code message key.
     * @return the resolved message.
     */
    private String message(final String code) {
        return messageSource.getMessage(code, null, LocaleContextHolder.getLocale());
    }
}
