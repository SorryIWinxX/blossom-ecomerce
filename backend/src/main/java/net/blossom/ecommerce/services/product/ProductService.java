package net.blossom.ecommerce.services.product;

import java.util.ArrayList;
import java.util.List;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.models.product.Category;
import net.blossom.ecommerce.models.product.Product;
import net.blossom.ecommerce.payloads.common.response.PageResponse;
import net.blossom.ecommerce.payloads.product.request.ProductRequest;
import net.blossom.ecommerce.payloads.product.request.ProductSearchRequest;
import net.blossom.ecommerce.payloads.product.response.ProductResponse;
import net.blossom.ecommerce.repositories.product.CategoryRepository;
import net.blossom.ecommerce.repositories.product.ProductRepository;
import net.blossom.ecommerce.repositories.product.ProductSpecifications;
import net.blossom.ecommerce.validator.product.ProductSearchValidator;
import net.blossom.ecommerce.validator.product.ProductValidator;

/**
 * Catalog search and product management.
 *
 * <p>
 * Deleting a product is logical ({@code active = false}): orders keep pointing to it, and it disappears from the
 * catalog and from every other operation.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Service
@RequiredArgsConstructor
public class ProductService {

    /** Persistence of products. */
    private final ProductRepository productRepository;

    /** Persistence of categories. */
    private final CategoryRepository categoryRepository;

    /** Validates product data. */
    private final ProductValidator productValidator;

    /** Validates search criteria. */
    private final ProductSearchValidator productSearchValidator;

    /** Source of the catalog messages. */
    private final MessageSource messageSource;

    /**
     * Searches the active products.
     *
     * @param request search criteria, all optional.
     * @return the requested page.
     * @throws ResponseStatusException 400 if the paging, price range or sort is invalid.
     */
    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> search(final ProductSearchRequest request) {
        productSearchValidator.validateOrThrow(request);

        final List<Specification<Product>> criteria = new ArrayList<>();
        criteria.add(ProductSpecifications.isActive());
        if (request.name() != null && !request.name().isBlank()) {
            criteria.add(ProductSpecifications.nameContains(request.name()));
        }
        if (request.categoryId() != null) {
            criteria.add(ProductSpecifications.categoryEquals(request.categoryId()));
        }
        if (request.minPrice() != null) {
            criteria.add(ProductSpecifications.priceAtLeast(request.minPrice()));
        }
        if (request.maxPrice() != null) {
            criteria.add(ProductSpecifications.priceAtMost(request.maxPrice()));
        }

        final PageRequest pageable = PageRequest.of(request.page(), request.size(), toSort(request.sort()));
        return PageResponse.of(productRepository.findAll(Specification.allOf(criteria), pageable),
                ProductResponse::of);
    }

    /**
     * Returns an active product.
     *
     * @param productId product identifier.
     * @return the product.
     * @throws ResponseStatusException 404 if it does not exist or was deleted.
     */
    @Transactional(readOnly = true)
    public ProductResponse findById(final Long productId) {
        return ProductResponse.of(findActive(productId));
    }

    /**
     * Creates a product.
     *
     * @param request product data.
     * @return the created product.
     * @throws ResponseStatusException 400 if the data is invalid or the category does not exist.
     */
    @Transactional
    public ProductResponse create(final ProductRequest request) {
        productValidator.validateOrThrow(request);
        final Product product = Product.builder().build();
        apply(product, request);
        return ProductResponse.of(productRepository.save(product));
    }

    /**
     * Replaces the data of a product.
     *
     * @param productId product identifier.
     * @param request new product data.
     * @return the updated product.
     * @throws ResponseStatusException 404 if the product does not exist, 400 if the data is invalid.
     */
    @Transactional
    public ProductResponse update(final Long productId, final ProductRequest request) {
        final Product product = findActive(productId);
        productValidator.validateOrThrow(request);
        apply(product, request);
        return ProductResponse.of(product);
    }

    /**
     * Removes a product from the catalog.
     *
     * @param productId product identifier.
     * @throws ResponseStatusException 404 if the product does not exist or was already deleted.
     */
    @Transactional
    public void delete(final Long productId) {
        findActive(productId).setActive(false);
    }

    /**
     * Loads an active product with its category.
     *
     * @param productId product identifier.
     * @return the product.
     * @throws ResponseStatusException 404 if it does not exist or was deleted.
     */
    private Product findActive(final Long productId) {
        return productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, message("product.not-found")));
    }

    /**
     * Copies validated data into a product.
     *
     * @param product product to fill.
     * @param request validated data.
     * @throws ResponseStatusException 400 if the category does not exist.
     */
    private void apply(final Product product, final ProductRequest request) {
        final Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, message("category.not-found")));
        product.setName(request.name().trim());
        product.setDescription(blankToNull(request.description()));
        product.setPrice(request.price());
        product.setStock(request.stock());
        product.setImageUrl(blankToNull(request.imageUrl()));
        product.setCategory(category);
    }

    /**
     * Turns a validated {@code field,direction} sort into a Spring sort, breaking ties by id so pages are stable.
     *
     * @param sort whitelisted sort value.
     * @return the sort.
     */
    private static Sort toSort(final String sort) {
        final String[] parts = sort.split(",");
        return Sort.by(Sort.Direction.fromString(parts[1]), parts[0]).and(Sort.by("id"));
    }

    /**
     * Normalises an optional text.
     *
     * @param value text as received.
     * @return the trimmed text, or {@code null} when blank.
     */
    private static String blankToNull(final String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    /**
     * Resolves a catalog message for the current locale.
     *
     * @param code message key.
     * @return the resolved message.
     */
    private String message(final String code) {
        return messageSource.getMessage(code, null, LocaleContextHolder.getLocale());
    }
}
