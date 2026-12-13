package net.blossom.ecommerce.payloads.product.response;

import io.swagger.v3.oas.annotations.media.Schema;
import net.blossom.ecommerce.models.product.Category;

/**
 * Category of the catalog.
 *
 * @param id category identifier.
 * @param name category name.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "categoryResponse", description = "Category of the catalog.")
public record CategoryResponse(
        @Schema(description = "Category identifier", example = "1") Long id,
        @Schema(description = "Category name", example = "Bouquets") String name) {

    /**
     * Builds the response of a category.
     *
     * @param category category entity.
     * @return the category response.
     */
    public static CategoryResponse of(final Category category) {
        return new CategoryResponse(category.getId(), category.getName());
    }
}
