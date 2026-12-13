package net.blossom.ecommerce.payloads.product.request;

import java.math.BigDecimal;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Data to create or replace a product.
 *
 * @param name display name.
 * @param description long description, optional.
 * @param price unit price, greater than 0 with at most 2 decimals.
 * @param stock units available, 0 or more.
 * @param imageUrl picture URL, optional.
 * @param categoryId identifier of an existing category.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "productRequest", description = "Data to create or replace a product.")
public record ProductRequest(
        @Schema(description = "Display name", example = "Orchid Elegance", maxLength = 120) String name,
        @Schema(description = "Long description", example = "White phalaenopsis orchid.", maxLength = 1000)
        String description,
        @Schema(description = "Unit price", example = "39.90") BigDecimal price,
        @Schema(description = "Units available", example = "12") Integer stock,
        @Schema(description = "Picture URL", example = "https://example.com/orchid.jpg", maxLength = 500)
        String imageUrl,
        @Schema(description = "Category identifier", example = "2") Long categoryId) {
}
