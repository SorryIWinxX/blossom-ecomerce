package net.blossom.ecommerce.services.product;

import java.util.List;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.models.product.Category;
import net.blossom.ecommerce.payloads.product.request.CategoryRequest;
import net.blossom.ecommerce.payloads.product.response.CategoryResponse;
import net.blossom.ecommerce.repositories.product.CategoryRepository;
import net.blossom.ecommerce.repositories.product.ProductRepository;
import net.blossom.ecommerce.validator.product.CategoryValidator;

/**
 * Categories of the catalog: public list and management by administrators.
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

    /** Persistence of products, to know whether a category is in use. */
    private final ProductRepository productRepository;

    /** Validates category data. */
    private final CategoryValidator categoryValidator;

    /** Source of the catalog messages. */
    private final MessageSource messageSource;

    /**
     * Lists every category in alphabetical order.
     *
     * @return the categories.
     */
    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll(Sort.by("name")).stream().map(CategoryResponse::of).toList();
    }

    /**
     * Creates a category.
     *
     * @param request category data.
     * @return the created category.
     * @throws ResponseStatusException 400 if the name is invalid, 409 if it is taken.
     */
    @Transactional
    public CategoryResponse create(final CategoryRequest request) {
        categoryValidator.validateOrThrow(request);
        final String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw nameTaken();
        }
        return CategoryResponse.of(saveAndFlush(Category.builder().name(name).build()));
    }

    /**
     * Renames a category.
     *
     * @param categoryId category identifier.
     * @param request new category data.
     * @return the renamed category.
     * @throws ResponseStatusException 404 if it does not exist, 400 if the name is invalid, 409 if it is taken.
     */
    @Transactional
    public CategoryResponse update(final Long categoryId, final CategoryRequest request) {
        final Category category = find(categoryId);
        categoryValidator.validateOrThrow(request);
        final String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, categoryId)) {
            throw nameTaken();
        }
        category.setName(name);
        return CategoryResponse.of(saveAndFlush(category));
    }

    /**
     * Deletes a category without products.
     *
     * @param categoryId category identifier.
     * @throws ResponseStatusException 404 if it does not exist, 409 if any product, even a removed one, uses it.
     */
    @Transactional
    public void delete(final Long categoryId) {
        final Category category = find(categoryId);
        if (productRepository.existsByCategoryId(categoryId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, message("category.in-use"));
        }
        categoryRepository.delete(category);
    }

    /**
     * Loads a category.
     *
     * @param categoryId category identifier.
     * @return the category.
     * @throws ResponseStatusException 404 if it does not exist.
     */
    private Category find(final Long categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, message("category.not-found")));
    }

    /**
     * Saves a category right away, so a name taken by a concurrent request fails here as a conflict.
     *
     * @param category category to save.
     * @return the saved category.
     * @throws ResponseStatusException 409 if the name was taken in the meantime.
     */
    private Category saveAndFlush(final Category category) {
        try {
            return categoryRepository.saveAndFlush(category);
        } catch (DataIntegrityViolationException exception) {
            // Another request took the same name between the check and the write.
            throw nameTaken();
        }
    }

    /**
     * Builds the error of a name already in use.
     *
     * @return the 409 error.
     */
    private ResponseStatusException nameTaken() {
        return new ResponseStatusException(HttpStatus.CONFLICT, message("category.name-taken"));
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
