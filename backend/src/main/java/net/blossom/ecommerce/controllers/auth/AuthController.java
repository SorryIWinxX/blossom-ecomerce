package net.blossom.ecommerce.controllers.auth;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.auth.request.LoginRequest;
import net.blossom.ecommerce.payloads.auth.request.RegisterRequest;
import net.blossom.ecommerce.payloads.auth.response.AuthResponse;
import net.blossom.ecommerce.payloads.auth.response.UserResponse;
import net.blossom.ecommerce.services.auth.AuthService;
import net.blossom.ecommerce.services.auth.AuthenticatedUser;
import net.blossom.ecommerce.utils.Constants;

/**
 * Registration, login and profile of the signed-in user.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Tag(name = "Authentication", description = "Customer registration, login with JWT and current user")
@RestController
@RequestMapping(path = Constants.AUTH_PATH, produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class AuthController {

    /** Authentication use cases. */
    private final AuthService authService;

    /**
     * Creates a customer account and signs it in.
     *
     * @param request registration data.
     * @return 201 with the session of the new customer.
     */
    @Operation(summary = "Register a customer",
            description = "Creates a customer account and returns its session. 400 if the data is invalid, "
                    + "409 if the email is already registered.")
    @SecurityRequirements
    @PostMapping(path = "/register", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<AuthResponse> register(@RequestBody final RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    /**
     * Signs a user in.
     *
     * @param request login credentials.
     * @return 200 with the session of the user.
     */
    @Operation(summary = "Log in",
            description = "Returns a Bearer token for valid credentials. 401 if the email or password is wrong.")
    @SecurityRequirements
    @PostMapping(path = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<AuthResponse> login(@RequestBody final LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    /**
     * Returns the profile of the signed-in user.
     *
     * @param principal identity of the access token.
     * @return 200 with the profile.
     */
    @Operation(summary = "Current user",
            description = "Returns the profile of the token's user. 401 without a valid token.")
    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(
            @Parameter(hidden = true) @AuthenticationPrincipal final AuthenticatedUser principal) {
        return ResponseEntity.ok(authService.me(principal));
    }
}
