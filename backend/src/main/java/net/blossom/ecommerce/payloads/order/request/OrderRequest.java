package net.blossom.ecommerce.payloads.order.request;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Order to place. Prices are not sent: the backend charges the current catalog price.
 *
 * @param items lines of the order, one per product.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Schema(description = "Products and quantities to order")
public record OrderRequest(List<OrderItemRequest> items) {
}
