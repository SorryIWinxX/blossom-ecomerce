package net.blossom.ecommerce.services.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.models.status.Role;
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
 * Unit tests of {@link AuthService}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final Instant EXPIRES_AT = Instant.parse("2026-12-12T20:00:00Z");

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private RegisterValidator registerValidator;

    @Mock
    private LoginValidator loginValidator;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        when(passwordEncoder.encode(anyString())).thenReturn("$dummy");
        final StaticMessageSource messages = new StaticMessageSource();
        messages.setUseCodeAsDefaultMessage(true);
        authService = new AuthService(userRepository, passwordEncoder, jwtService, registerValidator, loginValidator,
                messages);
    }

    @Test
    void registerCreatesNormalisedCustomerAndReturnsItsSession() {
        when(userRepository.existsByEmailIgnoreCase("ana@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Secret123!")).thenReturn("$hash");
        when(jwtService.issue(any())).thenReturn(new JwtService.IssuedToken("token", EXPIRES_AT));

        final AuthResponse response = authService.register(
                new RegisterRequest("  Ana Gómez ", " Ana@Example.COM ", "Secret123!"));

        final ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).saveAndFlush(saved.capture());
        assertThat(saved.getValue()).isInstanceOf(Customer.class);
        assertThat(saved.getValue().getEmail()).isEqualTo("ana@example.com");
        assertThat(saved.getValue().getFullName()).isEqualTo("Ana Gómez");
        assertThat(saved.getValue().getPasswordHash()).isEqualTo("$hash");
        assertThat(response.token()).isEqualTo("token");
        assertThat(response.expiresAt()).isEqualTo(EXPIRES_AT);
        assertThat(response.user().role()).isEqualTo(Role.CUSTOMER);
    }

    @Test
    void registerRejectsTakenEmailWithConflict() {
        when(userRepository.existsByEmailIgnoreCase("ana@example.com")).thenReturn(true);

        assertStatus(() -> authService.register(new RegisterRequest("Ana", "ana@example.com", "Secret123!")),
                HttpStatus.CONFLICT, "auth.email-taken");
        verify(userRepository, never()).saveAndFlush(any());
    }

    @Test
    void registerTurnsConcurrentDuplicateIntoConflict() {
        when(userRepository.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("uk_users_email"));

        assertStatus(() -> authService.register(new RegisterRequest("Ana", "ana@example.com", "Secret123!")),
                HttpStatus.CONFLICT, "auth.email-taken");
    }

    @Test
    void loginReturnsSessionForValidCredentials() {
        final Customer customer = customer();
        when(userRepository.findByEmailIgnoreCase("ana@example.com")).thenReturn(Optional.of(customer));
        when(passwordEncoder.matches("Secret123!", "$hash")).thenReturn(true);
        when(jwtService.issue(customer)).thenReturn(new JwtService.IssuedToken("token", EXPIRES_AT));

        final AuthResponse response = authService.login(new LoginRequest(" ANA@example.com", "Secret123!"));

        assertThat(response.user()).isEqualTo(new UserResponse(7L, "ana@example.com", "Ana", Role.CUSTOMER));
    }

    @Test
    void loginRejectsWrongPasswordWithUnauthorized() {
        when(userRepository.findByEmailIgnoreCase("ana@example.com")).thenReturn(Optional.of(customer()));
        when(passwordEncoder.matches("wrong-pass", "$hash")).thenReturn(false);

        assertStatus(() -> authService.login(new LoginRequest("ana@example.com", "wrong-pass")),
                HttpStatus.UNAUTHORIZED, "auth.invalid-credentials");
    }

    @Test
    void loginRejectsUnknownEmailAfterCheckingADummyHash() {
        when(userRepository.findByEmailIgnoreCase("ghost@example.com")).thenReturn(Optional.empty());

        assertStatus(() -> authService.login(new LoginRequest("ghost@example.com", "Secret123!")),
                HttpStatus.UNAUTHORIZED, "auth.invalid-credentials");
        verify(passwordEncoder).matches(eq("Secret123!"), eq("$dummy"));
    }

    @Test
    void meReturnsTheCurrentProfile() {
        when(userRepository.findById(7L)).thenReturn(Optional.of(customer()));

        assertThat(authService.me(new AuthenticatedUser(7L, "ana@example.com", Role.CUSTOMER)).fullName())
                .isEqualTo("Ana");
    }

    @Test
    void meRejectsDeletedUserWithUnauthorized() {
        when(userRepository.findById(7L)).thenReturn(Optional.empty());

        assertStatus(() -> authService.me(new AuthenticatedUser(7L, "ana@example.com", Role.CUSTOMER)),
                HttpStatus.UNAUTHORIZED, "auth.unauthorized");
    }

    private static Customer customer() {
        return Customer.builder().id(7L).email("ana@example.com").fullName("Ana").passwordHash("$hash").build();
    }

    private static void assertStatus(final org.assertj.core.api.ThrowableAssert.ThrowingCallable call,
            final HttpStatus status, final String reason) {
        assertThatThrownBy(call).isInstanceOfSatisfying(ResponseStatusException.class, exception -> {
            assertThat(exception.getStatusCode()).isEqualTo(status);
            assertThat(exception.getReason()).isEqualTo(reason);
        });
    }
}
