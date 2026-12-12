package net.blossom.ecommerce.services.health;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.List;

import javax.sql.DataSource;

import org.junit.jupiter.api.Test;

import net.blossom.ecommerce.configurations.ApplicationProperties;
import net.blossom.ecommerce.payloads.health.response.HealthResponse;

/**
 * Unit tests of {@link HealthService}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class HealthServiceTest {

    private static final ApplicationProperties PROPERTIES = new ApplicationProperties(
            "Blossom", "1.0.0", new ApplicationProperties.Cors(List.of()), null);

    @Test
    void healthReturnsUpWhenConnectionIsValid() throws SQLException {
        final DataSource dataSource = mock(DataSource.class);
        final Connection connection = mock(Connection.class);
        when(dataSource.getConnection()).thenReturn(connection);
        when(connection.isValid(2)).thenReturn(true);

        final HealthResponse response = new HealthService(PROPERTIES, dataSource).health();

        assertThat(response.status()).isEqualTo("UP");
        assertThat(response.version()).isEqualTo("1.0.0");
    }

    @Test
    void healthReturnsDownWhenDatabaseConnectionFails() throws SQLException {
        final DataSource dataSource = mock(DataSource.class);
        when(dataSource.getConnection()).thenThrow(new SQLException("database unavailable"));

        final HealthResponse response = new HealthService(PROPERTIES, dataSource).health();

        assertThat(response.status()).isEqualTo("DOWN");
        assertThat(response.database()).isEqualTo("DOWN");
    }
}
