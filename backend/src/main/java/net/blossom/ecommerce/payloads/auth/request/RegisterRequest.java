package net.blossom.ecommerce.payloads.auth.request;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Data to create a customer account.
 *
 * @param fullName name shown in the store.
 * @param email login email, unique and case insensitive.
 * @param password plain password, hashed before it is stored.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "registerRequest", description = "Data to create a customer account.")
public record RegisterRequest(
        @Schema(description = "Name shown in the store", example = "Ana Gómez", maxLength = 120) String fullName,
        @Schema(description = "Login email", example = "ana@example.com", maxLength = 160) String email,
        @Schema(description = "Password", example = "Secret123!", minLength = 8, maxLength = 72) String password) {
}
