package net.blossom.ecommerce.services.product;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.product.response.CategoryResponse;
import net.blossom.ecommerce.repositories.product.CategoryRepository;

/**
 * Categories of the catalog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Service
@RequiredArgsConstructor
public class CategoryService {

    /** Persistence of categories. */
    private final CategoryRepository categoryRepository;

    /**
     * Lists every category in alphabetical order.
     *
     * @return the categories.
     */
    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll(Sort.by("name")).stream().map(CategoryResponse::of).toList();
    }
}
