package net.blossom.ecommerce.payloads.order.response;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;
import net.blossom.ecommerce.models.order.Order;
import net.blossom.ecommerce.models.status.OrderStatus;

/**
 * Placed order.
 *
 * @param id order number.
 * @param status lifecycle status.
 * @param total amount charged.
 * @param createdAt moment the order was placed.
 * @param items lines of the order.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Schema(description = "Placed order")
public record OrderResponse(Long id, OrderStatus status, BigDecimal total, Instant createdAt,
        List<OrderItemResponse> items) {

    /**
     * Maps an order. Its items and their products must be loaded.
     *
     * @param order order.
     * @return the response.
     */
    public static OrderResponse of(final Order order) {
        return new OrderResponse(order.getId(), order.getStatus(), order.getTotal(), order.getCreatedAt(),
                order.getItems().stream().map(OrderItemResponse::of).toList());
    }
}
