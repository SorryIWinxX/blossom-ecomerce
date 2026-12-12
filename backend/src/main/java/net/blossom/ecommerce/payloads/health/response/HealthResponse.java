package net.blossom.ecommerce.payloads.health.response;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Health status of the API and its database.
 *
 * @param status overall status, {@code UP} or {@code DOWN}.
 * @param application application name.
 * @param version application version.
 * @param database database status, {@code UP} or {@code DOWN}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "healthResponse", description = "Health status of the API and its database.")
public record HealthResponse(
        @Schema(description = "Overall status", example = "UP") String status,
        @Schema(description = "Application name", example = "Blossom E-commerce API") String application,
        @Schema(description = "Application version", example = "1.0.0") String version,
        @Schema(description = "Database status", example = "UP") String database) {
}
