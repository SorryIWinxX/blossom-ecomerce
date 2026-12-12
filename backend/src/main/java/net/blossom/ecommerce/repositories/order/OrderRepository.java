package net.blossom.ecommerce.repositories.order;

import org.springframework.data.jpa.repository.JpaRepository;

import net.blossom.ecommerce.models.order.Order;

/**
 * Persistence of orders. Items are saved through the cascade of {@link Order#getItems()}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public interface OrderRepository extends JpaRepository<Order, Long> {
}
