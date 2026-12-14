package net.blossom.ecommerce.utils;

/**
 * Application-wide constants shared by controllers, services and configuration.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public final class Constants {

    // Health

    /** Status reported when the application and its database are reachable. */
    public static final String STATUS_UP = "UP";

    /** Status reported when a dependency is unreachable. */
    public static final String STATUS_DOWN = "DOWN";

    private Constants() {
    }

    /** Method-security expression of the endpoints only administrators can call. */
    public static final String ADMIN_ONLY = "hasRole('ADMIN')";

    /** Method-security expression of the endpoints only customers can call. */
    public static final String CUSTOMER_ONLY = "hasRole('CUSTOMER')";
}
