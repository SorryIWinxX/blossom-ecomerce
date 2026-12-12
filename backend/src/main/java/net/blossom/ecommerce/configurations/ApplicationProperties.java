package net.blossom.ecommerce.configurations;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Typed view of the custom {@code application.*} configuration keys.
 *
 * @param name human readable application name.
 * @param version application version, filtered from the Maven project.
 * @param cors cross-origin settings for the frontend.
 * @param security authentication settings.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@ConfigurationProperties(prefix = "application")
public record ApplicationProperties(String name, String version, Cors cors, Security security) {

    /**
     * Cross-origin settings.
     *
     * @param allowedOrigins origins allowed to call the API from a browser.
     *
     * @author Daniel La Rotta
     * @version 2026-12-12
     * @since 1.0.0
     */
    public record Cors(List<String> allowedOrigins) {
    }

    /**
     * Authentication settings.
     *
     * @param jwt settings of the access tokens.
     *
     * @author Daniel La Rotta
     * @version 2026-12-12
     * @since 1.0.0
     */
    public record Security(Jwt jwt) {
    }

    /**
     * Settings of the JSON Web Tokens issued at login.
     *
     * @param secret HMAC-SHA256 signing key, at least 32 characters long.
     * @param expirationMinutes lifetime of a token, in minutes.
     *
     * @author Daniel La Rotta
     * @version 2026-12-12
     * @since 1.0.0
     */
    public record Jwt(String secret, long expirationMinutes) {
    }
}
