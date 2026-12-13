package net.blossom.ecommerce.payloads.product.request;

import java.math.BigDecimal;

/**
 * Criteria of a catalog search. Every filter is optional.
 *
 * @param name text the product name must contain, ignoring case.
 * @param categoryId category the product must belong to.
 * @param minPrice inclusive minimum price.
 * @param maxPrice inclusive maximum price.
 * @param page zero-based page number.
 * @param size page size.
 * @param sort {@code field,direction}, for example {@code price,asc}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public record ProductSearchRequest(String name, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice, int page,
        int size, String sort) {
}
