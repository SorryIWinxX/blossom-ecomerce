package net.blossom.ecommerce.models.status;

/**
 * Lifecycle of an order.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public enum OrderStatus {

    /** Created and awaiting payment. */
    PENDING,

    /** Paid by the customer. */
    PAID,

    /** Handed to the carrier. */
    SHIPPED,

    /** Cancelled before shipping. */
    CANCELLED
}
