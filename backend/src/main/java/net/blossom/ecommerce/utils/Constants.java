package net.blossom.ecommerce.utils;

/**
 * Application-wide constants shared by controllers, services and configuration.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public final class Constants {

    // Routes

    /** Base path of every REST endpoint. */
    public static final String API_BASE_PATH = "/api";

    /** Health check endpoint. */
    public static final String HEALTH_PATH = API_BASE_PATH + "/health";

    // Health

    /** Status reported when the application and its database are reachable. */
    public static final String STATUS_UP = "UP";

    /** Status reported when a dependency is unreachable. */
    public static final String STATUS_DOWN = "DOWN";

    private Constants() {
    }
}
