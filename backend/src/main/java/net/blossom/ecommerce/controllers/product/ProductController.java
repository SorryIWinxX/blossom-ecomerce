package net.blossom.ecommerce.controllers.product;

import java.math.BigDecimal;
import java.net.URI;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.common.response.PageResponse;
import net.blossom.ecommerce.payloads.product.request.ProductRequest;
import net.blossom.ecommerce.payloads.product.request.ProductSearchRequest;
import net.blossom.ecommerce.payloads.product.response.ProductResponse;
import net.blossom.ecommerce.services.product.ProductService;
import net.blossom.ecommerce.utils.Constants;

/**
 * Product catalog: public search and detail, and product management for administrators.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Tag(name = "Products", description = "Catalog search and product management")
@RestController
@RequestMapping(path = Constants.PRODUCTS_PATH, produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class ProductController {

    /** Role check of the management endpoints. */
    private static final String ADMIN_ONLY = "hasRole('ADMIN')";

    /** Product use cases. */
    private final ProductService productService;

    /**
     * Searches the catalog.
     *
     * @param name text the name must contain.
     * @param categoryId category filter.
     * @param minPrice inclusive minimum price.
     * @param maxPrice inclusive maximum price.
     * @param page zero-based page.
     * @param size page size.
     * @param sort {@code field,direction}.
     * @return 200 with the requested page.
     */
    @Operation(summary = "Search products",
            description = "Active products filtered by name, category and price range, paged and sorted. "
                    + "400 if the paging, range or sort is invalid.")
    @SecurityRequirements
    @GetMapping
    public ResponseEntity<PageResponse<ProductResponse>> search(
            @Parameter(description = "Text the name contains, ignoring case", example = "rose")
            @RequestParam(required = false) final String name,
            @Parameter(description = "Category identifier", example = "1")
            @RequestParam(name = "category-id", required = false) final Long categoryId,
            @Parameter(description = "Inclusive minimum price", example = "20")
            @RequestParam(name = "min-price", required = false) final BigDecimal minPrice,
            @Parameter(description = "Inclusive maximum price", example = "50")
            @RequestParam(name = "max-price", required = false) final BigDecimal maxPrice,
            @Parameter(description = "Zero-based page", example = "0")
            @RequestParam(defaultValue = "0") final int page,
            @Parameter(description = "Page size, 1 to 48", example = "12")
            @RequestParam(defaultValue = "12") final int size,
            @Parameter(description = "name,asc | name,desc | price,asc | price,desc | createdAt,desc",
                    example = "price,asc")
            @RequestParam(defaultValue = "name,asc") final String sort) {
        return ResponseEntity.ok(productService.search(
                new ProductSearchRequest(name, categoryId, minPrice, maxPrice, page, size, sort)));
    }

    /**
     * Returns a product.
     *
     * @param productId product identifier.
     * @return 200 with the product.
     */
    @Operation(summary = "Product detail", description = "An active product. 404 if it does not exist.")
    @SecurityRequirements
    @GetMapping("/{product-id}")
    public ResponseEntity<ProductResponse> findById(@PathVariable("product-id") final Long productId) {
        return ResponseEntity.ok(productService.findById(productId));
    }

    /**
     * Creates a product.
     *
     * @param request product data.
     * @return 201 with the product and its location.
     */
    @Operation(summary = "Create a product (admin)",
            description = "400 if the data is invalid or the category does not exist, 403 for non-admins.")
    @PreAuthorize(ADMIN_ONLY)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ProductResponse> create(@RequestBody final ProductRequest request) {
        final ProductResponse created = productService.create(request);
        return ResponseEntity.created(URI.create(Constants.PRODUCTS_PATH + "/" + created.id())).body(created);
    }

    /**
     * Replaces a product.
     *
     * @param productId product identifier.
     * @param request new product data.
     * @return 200 with the updated product.
     */
    @Operation(summary = "Update a product (admin)",
            description = "404 if the product does not exist, 400 if the data is invalid, 403 for non-admins.")
    @PreAuthorize(ADMIN_ONLY)
    @PutMapping(path = "/{product-id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ProductResponse> update(@PathVariable("product-id") final Long productId,
            @RequestBody final ProductRequest request) {
        return ResponseEntity.ok(productService.update(productId, request));
    }

    /**
     * Removes a product from the catalog (logical delete).
     *
     * @param productId product identifier.
     * @return 204.
     */
    @Operation(summary = "Delete a product (admin)",
            description = "Hides the product from the catalog; past orders keep it. 404 if it does not exist.")
    @PreAuthorize(ADMIN_ONLY)
    @DeleteMapping("/{product-id}")
    public ResponseEntity<Void> delete(@PathVariable("product-id") final Long productId) {
        productService.delete(productId);
        return ResponseEntity.noContent().build();
    }
}
