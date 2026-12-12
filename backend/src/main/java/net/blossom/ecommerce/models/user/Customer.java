package net.blossom.ecommerce.models.user;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import net.blossom.ecommerce.models.status.Role;

/**
 * Shopper that places orders.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Entity
@DiscriminatorValue("CUSTOMER")
@SuperBuilder
@NoArgsConstructor
@Getter
@Setter
public class Customer extends User {

    /** Contact phone number. */
    @Column(length = 30)
    private String phone;

    /** Default delivery address. */
    @Column(name = "shipping_address")
    private String shippingAddress;

    @Override
    public Role getRole() {
        return Role.CUSTOMER;
    }
}
