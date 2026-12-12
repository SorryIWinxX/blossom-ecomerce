package net.blossom.ecommerce.payloads.common.response;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Body of every error answered by the API.
 *
 * @param status HTTP status code.
 * @param message message for the user, resolved from {@code messages.properties} when the API defines one.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "apiErrorResponse", description = "Body of every error answered by the API.")
public record ApiErrorResponse(
        @Schema(description = "HTTP status code", example = "400") int status,
        @Schema(description = "Message for the user", example = "Invalid email or password.") String message) {
}
