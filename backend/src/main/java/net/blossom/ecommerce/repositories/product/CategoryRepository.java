package net.blossom.ecommerce.repositories.product;

import org.springframework.data.jpa.repository.JpaRepository;

import net.blossom.ecommerce.models.product.Category;

/**
 * Persistence of product categories.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public interface CategoryRepository extends JpaRepository<Category, Long> {
}
