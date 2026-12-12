package net.blossom.ecommerce.services.health;

import java.sql.Connection;
import java.sql.SQLException;

import javax.sql.DataSource;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.blossom.ecommerce.configurations.ApplicationProperties;
import net.blossom.ecommerce.payloads.health.response.HealthResponse;
import net.blossom.ecommerce.utils.Constants;

/**
 * Reports whether the API can reach its database. Used by the Docker health check and the frontend home page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HealthService {

    /** Seconds to wait for the database to answer the validation query. */
    private static final int VALIDATION_TIMEOUT_SECONDS = 2;

    /** Application name and version. */
    private final ApplicationProperties properties;

    /** Connection pool of the database. */
    private final DataSource dataSource;

    /**
     * Checks the application and its database.
     *
     * @return {@code UP} when the database answers, {@code DOWN} otherwise.
     */
    public HealthResponse health() {
        final String database = isDatabaseUp() ? Constants.STATUS_UP : Constants.STATUS_DOWN;
        return new HealthResponse(database, properties.name(), properties.version(), database);
    }

    /**
     * Opens a pooled connection and validates it.
     *
     * @return {@code true} if the database answered in time.
     */
    private boolean isDatabaseUp() {
        try (Connection connection = dataSource.getConnection()) {
            return connection.isValid(VALIDATION_TIMEOUT_SECONDS);
        } catch (final SQLException exception) {
            log.warn("Database health check failed: {}", exception.getMessage());
            return false;
        }
    }
}
