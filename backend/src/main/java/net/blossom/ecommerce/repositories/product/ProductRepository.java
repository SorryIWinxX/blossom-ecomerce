package net.blossom.ecommerce.repositories.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import net.blossom.ecommerce.models.product.Product;

/**
 * Persistence of products. {@link JpaSpecificationExecutor} enables the dynamic catalog search, where every filter
 * (name, category, price range) is optional.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
}
