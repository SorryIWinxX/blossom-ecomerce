package net.blossom.ecommerce.controllers.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import net.blossom.ecommerce.payloads.health.response.HealthResponse;
import net.blossom.ecommerce.services.health.HealthService;

/**
 * Unit tests of the status code chosen by {@link HealthController}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class HealthControllerTest {

    @Test
    void healthReturnsServiceUnavailableWhenDatabaseIsDown() {
        final HealthService service = mock(HealthService.class);
        when(service.health()).thenReturn(new HealthResponse("DOWN", "Blossom", "1.0.0", "DOWN"));

        final ResponseEntity<HealthResponse> response = new HealthController(service).health();

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
    }
}
