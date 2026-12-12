package net.blossom.ecommerce;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.utility.MountableFile;

/**
 * PostgreSQL container for integration tests, initialised with the same scripts as Docker Compose
 * ({@code database/init}), so tests run against the real schema and seed data.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

    /** Docker image, aligned with docker-compose.yml. */
    private static final String POSTGRES_IMAGE = "postgres:16-alpine";

    /** Init scripts, relative to the backend module where Maven runs the tests. */
    private static final String INIT_SCRIPTS = "../database/init";

    /**
     * Starts PostgreSQL once and wires its connection details into the datasource.
     *
     * @return the running container.
     */
    @Bean
    @ServiceConnection
    PostgreSQLContainer<?> postgresContainer() {
        return new PostgreSQLContainer<>(POSTGRES_IMAGE)
                .withCopyFileToContainer(MountableFile.forHostPath(INIT_SCRIPTS), "/docker-entrypoint-initdb.d/");
    }
}
