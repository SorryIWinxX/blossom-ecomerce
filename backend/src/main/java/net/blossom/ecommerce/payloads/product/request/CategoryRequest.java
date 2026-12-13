package net.blossom.ecommerce.payloads.product.request;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Data of a category to create or rename.
 *
 * @param name category name, unique regardless of case.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(description = "Data of a category")
public record CategoryRequest(@Schema(example = "Orchids") String name) {
}
