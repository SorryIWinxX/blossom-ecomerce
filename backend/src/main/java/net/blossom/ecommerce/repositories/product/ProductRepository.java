package net.blossom.ecommerce.repositories.product;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import net.blossom.ecommerce.models.product.Product;

/**
 * Persistence of products. Dynamic catalog searches combine {@link ProductSpecifications} through
 * {@link JpaSpecificationExecutor}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    /**
     * Searches products, loading their category in the same query to avoid one extra query per row (N+1).
     *
     * @param specification search criteria.
     * @param pageable page and sort.
     * @return the requested page.
     */
    @Override
    @EntityGraph(attributePaths = "category")
    Page<Product> findAll(Specification<Product> specification, Pageable pageable);

    /**
     * Finds a product visible in the catalog, with its category.
     *
     * @param id product identifier.
     * @return the product, if it exists and is active.
     */
    @EntityGraph(attributePaths = "category")
    Optional<Product> findByIdAndActiveTrue(Long id);

    /**
     * Tells whether any product, active or removed, belongs to a category. Removed products still reference their
     * category from past orders, so such a category cannot be deleted.
     *
     * @param categoryId category identifier.
     * @return {@code true} if the category has products.
     */
    boolean existsByCategoryId(Long categoryId);

    /**
     * Loads products and locks their rows until the transaction ends, so two orders cannot sell the same last unit.
     * Rows are locked in id order, which keeps concurrent orders from waiting on each other in a circle (deadlock).
     *
     * @param ids product identifiers.
     * @return the products that exist, active or not, in id order.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id in :ids order by p.id")
    List<Product> findAllForUpdate(@Param("ids") Collection<Long> ids);
}
