package net.blossom.ecommerce.models.user;

import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import net.blossom.ecommerce.models.status.Role;

/**
 * Back-office user that manages the catalog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Entity
@DiscriminatorValue("ADMIN")
@SuperBuilder
@NoArgsConstructor
public class Administrator extends User {

    @Override
    public Role getRole() {
        return Role.ADMIN;
    }
}
