package net.blossom.ecommerce.payloads.product.response;

import java.math.BigDecimal;

import io.swagger.v3.oas.annotations.media.Schema;
import net.blossom.ecommerce.models.product.Product;

/**
 * Product of the catalog.
 *
 * @param id product identifier.
 * @param name display name.
 * @param description long description, if any.
 * @param price unit price.
 * @param stock units available.
 * @param imageUrl picture URL, if any; the frontend draws an illustration otherwise.
 * @param category category of the product.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "productResponse", description = "Product of the catalog.")
public record ProductResponse(
        @Schema(description = "Product identifier", example = "1") Long id,
        @Schema(description = "Display name", example = "Lavender Dream Bouquet") String name,
        @Schema(description = "Long description", example = "Fresh lavender and lilac roses.") String description,
        @Schema(description = "Unit price", example = "45.00") BigDecimal price,
        @Schema(description = "Units available", example = "30") int stock,
        @Schema(description = "Picture URL", nullable = true) String imageUrl,
        @Schema(description = "Category of the product") CategoryResponse category) {

    /**
     * Builds the response of a product. The category must be loaded (see {@code ProductRepository}).
     *
     * @param product product entity.
     * @return the product response.
     */
    public static ProductResponse of(final Product product) {
        return new ProductResponse(product.getId(), product.getName(), product.getDescription(), product.getPrice(),
                product.getStock(), product.getImageUrl(), CategoryResponse.of(product.getCategory()));
    }
}
