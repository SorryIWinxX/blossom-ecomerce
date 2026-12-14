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

    /** Base path of the authentication endpoints. */
    public static final String AUTH_PATH = API_BASE_PATH + "/auth";

    /** Registration endpoint. */
    public static final String AUTH_REGISTER_PATH = AUTH_PATH + "/register";

    /** Login endpoint. */
    public static final String AUTH_LOGIN_PATH = AUTH_PATH + "/login";

    /** Base path of the product catalog. */
    public static final String PRODUCTS_PATH = API_BASE_PATH + "/products";

    /** Categories of the catalog. */
    public static final String CATEGORIES_PATH = API_BASE_PATH + "/categories";

    /** Base path of the order endpoints. */
    public static final String ORDERS_PATH = API_BASE_PATH + "/orders";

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
