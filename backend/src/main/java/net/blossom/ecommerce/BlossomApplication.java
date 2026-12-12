package net.blossom.ecommerce;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Entry point of the Blossom e-commerce REST API.
 *
 * <p>
 * The default in-memory user (with its generated password) is disabled: users live in the database and
 * authenticate with JWT.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@ConfigurationPropertiesScan
public class BlossomApplication {

    /**
     * Starts the Spring application context.
     *
     * @param args command line arguments.
     */
    public static void main(final String[] args) {
        SpringApplication.run(BlossomApplication.class, args);
    }
}
