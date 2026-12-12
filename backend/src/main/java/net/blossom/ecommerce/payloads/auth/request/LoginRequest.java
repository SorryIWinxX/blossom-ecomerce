package net.blossom.ecommerce.payloads.auth.request;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Credentials to sign in.
 *
 * @param email login email, case insensitive.
 * @param password plain password.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "loginRequest", description = "Credentials to sign in.")
public record LoginRequest(
        @Schema(description = "Login email", example = "customer@blossom.net") String email,
        @Schema(description = "Password", example = "Customer123!") String password) {
}
