package net.blossom.ecommerce.repositories.user;

import org.springframework.data.jpa.repository.JpaRepository;

import net.blossom.ecommerce.models.user.Customer;

/**
 * Persistence of customers, the users that place orders.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
public interface CustomerRepository extends JpaRepository<Customer, Long> {
}
