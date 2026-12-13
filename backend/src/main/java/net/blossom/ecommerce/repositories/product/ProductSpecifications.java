package net.blossom.ecommerce.repositories.product;

import java.math.BigDecimal;
import java.util.Locale;

import org.springframework.data.jpa.domain.Specification;

import net.blossom.ecommerce.models.product.Product;

/**
 * Reusable criteria of the catalog search. Each one is a small {@link Specification} that the service combines
 * with {@link Specification#allOf}, so new filters are added without touching the repository (Repository +
 * Specification pattern).
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public final class ProductSpecifications {

    private ProductSpecifications() {
    }

    /**
     * Keeps only products visible in the catalog.
     *
     * @return the criterion.
     */
    public static Specification<Product> isActive() {
        return (root, query, builder) -> builder.isTrue(root.get("active"));
    }

    /**
     * Keeps products whose name contains a text, ignoring case. It matches the trigram index on
     * {@code lower(name)}.
     *
     * @param text text to look for.
     * @return the criterion.
     */
    public static Specification<Product> nameContains(final String text) {
        final String pattern = "%" + escapeLike(text.trim().toLowerCase(Locale.ROOT)) + "%";
        return (root, query, builder) -> builder.like(builder.lower(root.get("name")), pattern, '\\');
    }

    /**
     * Keeps products of a category.
     *
     * @param categoryId category identifier.
     * @return the criterion.
     */
    public static Specification<Product> categoryEquals(final Long categoryId) {
        return (root, query, builder) -> builder.equal(root.get("category").get("id"), categoryId);
    }

    /**
     * Keeps products priced at least a minimum.
     *
     * @param minPrice inclusive minimum.
     * @return the criterion.
     */
    public static Specification<Product> priceAtLeast(final BigDecimal minPrice) {
        return (root, query, builder) -> builder.greaterThanOrEqualTo(root.get("price"), minPrice);
    }

    /**
     * Keeps products priced at most a maximum.
     *
     * @param maxPrice inclusive maximum.
     * @return the criterion.
     */
    public static Specification<Product> priceAtMost(final BigDecimal maxPrice) {
        return (root, query, builder) -> builder.lessThanOrEqualTo(root.get("price"), maxPrice);
    }

    /**
     * Escapes the wildcards of a LIKE pattern, so {@code %} and {@code _} typed by a user match themselves.
     *
     * @param text raw text.
     * @return the escaped text.
     */
    static String escapeLike(final String text) {
        return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
