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

    /**
     * Tells whether a category already uses a name, ignoring case.
     *
     * @param name name to look for.
     * @return {@code true} if it is taken.
     */
    boolean existsByNameIgnoreCase(String name);

    /**
     * Tells whether another category already uses a name, ignoring case.
     *
     * @param name name to look for.
     * @param id category to leave out, the one being renamed.
     * @return {@code true} if another category has it.
     */
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
