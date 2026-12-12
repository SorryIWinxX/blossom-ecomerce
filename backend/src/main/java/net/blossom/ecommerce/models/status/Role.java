package net.blossom.ecommerce.models.status;

/**
 * Security role of a user. Its name is also the discriminator value of the {@code users} table.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public enum Role {

    /** Shopper that places orders. */
    CUSTOMER,

    /** Back-office user that manages the catalog. */
    ADMIN;

    /**
     * Returns the Spring Security authority of the role.
     *
     * @return the authority name, for example {@code ROLE_ADMIN}.
     */
    public String authority() {
        return "ROLE_" + name();
    }
}
