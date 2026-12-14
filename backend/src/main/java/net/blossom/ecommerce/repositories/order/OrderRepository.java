package net.blossom.ecommerce.repositories.order;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import net.blossom.ecommerce.models.order.Order;

/**
 * Persistence of orders. Items are saved through the cascade of {@link Order#getItems()}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
public interface OrderRepository extends JpaRepository<Order, Long> {

    /**
     * Pages the orders of a customer, without their items: fetching a collection while paging would make Hibernate
     * page in memory. {@link #findWithItemsByIdIn(Collection)} then loads the items of just that page.
     *
     * @param customerId customer identifier.
     * @param pageable page and order wanted.
     * @return the page of orders.
     */
    Page<Order> findByCustomerId(Long customerId, Pageable pageable);

    /**
     * Loads orders with their items, products and categories in one query.
     *
     * @param ids order identifiers.
     * @return the orders, in no particular order.
     */
    @EntityGraph(attributePaths = { "items", "items.product", "items.product.category" })
    List<Order> findWithItemsByIdIn(Collection<Long> ids);

    /**
     * Loads an order with its items, products and categories in one query.
     *
     * @param id order identifier.
     * @return the order, if it exists.
     */
    @EntityGraph(attributePaths = { "items", "items.product", "items.product.category" })
    Optional<Order> findWithItemsById(Long id);
}
