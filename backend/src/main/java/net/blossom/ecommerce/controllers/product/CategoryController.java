package net.blossom.ecommerce.controllers.product;

import java.net.URI;
import java.util.List;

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
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.product.request.CategoryRequest;
import net.blossom.ecommerce.payloads.product.response.CategoryResponse;
import net.blossom.ecommerce.services.product.CategoryService;
import net.blossom.ecommerce.utils.Constants;

/**
 * Catalog categories: public list and management by administrators.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Tag(name = "Categories", description = "Categories used to filter the catalog")
@RestController
@RequestMapping(path = Constants.CATEGORIES_PATH, produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class CategoryController {

    /** Category use cases. */
    private final CategoryService categoryService;

    /**
     * Lists the categories.
     *
     * @return 200 with the categories in alphabetical order.
     */
    @Operation(summary = "List categories", description = "Every category, in alphabetical order.")
    @SecurityRequirements
    @GetMapping
    public ResponseEntity<List<CategoryResponse>> findAll() {
        return ResponseEntity.ok(categoryService.findAll());
    }

    /**
     * Creates a category.
     *
     * @param request category data.
     * @return 201 with the category and its location.
     */
    @Operation(summary = "Create a category (admin)",
            description = "400 if the name is invalid, 409 if another category has it, 403 for non-admins.")
    @PreAuthorize(Constants.ADMIN_ONLY)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<CategoryResponse> create(@RequestBody final CategoryRequest request) {
        final CategoryResponse created = categoryService.create(request);
        return ResponseEntity.created(URI.create(Constants.CATEGORIES_PATH + "/" + created.id())).body(created);
    }

    /**
     * Renames a category.
     *
     * @param categoryId category identifier.
     * @param request new category data.
     * @return 200 with the renamed category.
     */
    @Operation(summary = "Rename a category (admin)",
            description = "404 if it does not exist, 400 if the name is invalid, 409 if another category has it.")
    @PreAuthorize(Constants.ADMIN_ONLY)
    @PutMapping(path = "/{category-id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<CategoryResponse> update(@PathVariable("category-id") final Long categoryId,
            @RequestBody final CategoryRequest request) {
        return ResponseEntity.ok(categoryService.update(categoryId, request));
    }

    /**
     * Deletes a category without products.
     *
     * @param categoryId category identifier.
     * @return 204.
     */
    @Operation(summary = "Delete a category (admin)",
            description = "404 if it does not exist, 409 if any product, even a removed one, belongs to it.")
    @PreAuthorize(Constants.ADMIN_ONLY)
    @DeleteMapping("/{category-id}")
    public ResponseEntity<Void> delete(@PathVariable("category-id") final Long categoryId) {
        categoryService.delete(categoryId);
        return ResponseEntity.noContent().build();
    }
}
