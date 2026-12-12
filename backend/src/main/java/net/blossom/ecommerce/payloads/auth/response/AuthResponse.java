package net.blossom.ecommerce.payloads.auth.response;

import java.time.Instant;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Session opened by a login or a registration.
 *
 * @param token Bearer access token to send in the {@code Authorization} header.
 * @param expiresAt moment the token expires.
 * @param user profile of the signed-in user.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "authResponse", description = "Session opened by a login or a registration.")
public record AuthResponse(
        @Schema(description = "Bearer access token", example = "eyJhbGciOiJIUzI1NiJ9...") String token,
        @Schema(description = "Expiry of the token (UTC)", example = "2026-12-12T18:00:00Z") Instant expiresAt,
        @Schema(description = "Signed-in user") UserResponse user) {
}
