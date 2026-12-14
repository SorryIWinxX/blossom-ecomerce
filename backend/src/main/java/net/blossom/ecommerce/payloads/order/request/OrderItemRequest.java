package net.blossom.ecommerce.payloads.order.request;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * One line of an order to place.
 *
 * @param productId product to buy.
 * @param quantity units to buy.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Schema(description = "Product and quantity of an order line")
public record OrderItemRequest(
        @Schema(example = "1") Long productId,
        @Schema(example = "2") Integer quantity) {
}
