package net.blossom.ecommerce.controllers.health;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.health.response.HealthResponse;
import net.blossom.ecommerce.services.health.HealthService;
import net.blossom.ecommerce.utils.Constants;

/**
 * Public health check of the API.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Tag(name = "Health", description = "Availability of the API and its database")
@RestController
@RequestMapping(path = Constants.HEALTH_PATH, produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class HealthController {

    /** Service that checks the dependencies. */
    private final HealthService healthService;

    /**
     * Returns the health status: 200 when everything is up, 503 when the database is unreachable.
     *
     * @return the health status.
     */
    @Operation(summary = "Health check", description = "Returns 200 when the API and database are up, 503 otherwise.")
    @SecurityRequirements
    @GetMapping
    public ResponseEntity<HealthResponse> health() {
        final HealthResponse response = healthService.health();
        final HttpStatus status = Constants.STATUS_UP.equals(response.status())
                ? HttpStatus.OK
                : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(status).body(response);
    }
}
