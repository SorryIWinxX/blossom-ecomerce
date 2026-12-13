package net.blossom.ecommerce.controllers.product;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.product.response.CategoryResponse;
import net.blossom.ecommerce.services.product.CategoryService;
import net.blossom.ecommerce.utils.Constants;

/**
 * Public list of catalog categories.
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
}
