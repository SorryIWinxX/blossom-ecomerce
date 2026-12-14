package net.blossom.ecommerce.payloads.order.response;

import java.math.BigDecimal;

import io.swagger.v3.oas.annotations.media.Schema;
import net.blossom.ecommerce.models.order.OrderItem;

/**
 * Line of a placed order, with the price charged at the moment of the purchase.
 *
 * @param productId ordered product.
 * @param productName name of the product.
 * @param quantity ordered units.
 * @param unitPrice price charged per unit.
 * @param subtotal unit price multiplied by quantity.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Schema(description = "Line of an order")
public record OrderItemResponse(Long productId, String productName, int quantity, BigDecimal unitPrice,
        BigDecimal subtotal) {

    /**
     * Maps an order line. The product must be loaded.
     *
     * @param item order line.
     * @return the response.
     */
    public static OrderItemResponse of(final OrderItem item) {
        return new OrderItemResponse(item.getProduct().getId(), item.getProduct().getName(), item.getQuantity(),
                item.getUnitPrice(), item.subtotal());
    }
}
