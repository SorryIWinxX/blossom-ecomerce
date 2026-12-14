package net.blossom.ecommerce.payloads.order.response;

import java.math.BigDecimal;

import io.swagger.v3.oas.annotations.media.Schema;
import net.blossom.ecommerce.models.order.OrderItem;
import net.blossom.ecommerce.models.product.Product;
import net.blossom.ecommerce.payloads.product.response.CategoryResponse;

/**
 * Line of a placed order, with the price charged at the moment of the purchase.
 *
 * @param productId ordered product.
 * @param productName name of the product.
 * @param imageUrl photo of the product, if it has one.
 * @param category category of the product, whose illustration stands in for a missing photo.
 * @param quantity ordered units.
 * @param unitPrice price charged per unit.
 * @param subtotal unit price multiplied by quantity.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Schema(description = "Line of an order")
public record OrderItemResponse(Long productId, String productName, String imageUrl, CategoryResponse category,
        int quantity, BigDecimal unitPrice, BigDecimal subtotal) {

    /**
     * Maps an order line. Its product and the product's category must be loadable.
     *
     * @param item order line.
     * @return the response.
     */
    public static OrderItemResponse of(final OrderItem item) {
        final Product product = item.getProduct();
        return new OrderItemResponse(product.getId(), product.getName(), product.getImageUrl(),
                CategoryResponse.of(product.getCategory()), item.getQuantity(), item.getUnitPrice(), item.subtotal());
    }
}
