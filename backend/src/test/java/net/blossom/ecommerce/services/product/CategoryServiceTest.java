package net.blossom.ecommerce.services.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.models.product.Category;
import net.blossom.ecommerce.payloads.product.request.CategoryRequest;
import net.blossom.ecommerce.repositories.product.CategoryRepository;
import net.blossom.ecommerce.repositories.product.ProductRepository;
import net.blossom.ecommerce.validator.product.CategoryValidator;

/**
 * Unit tests of {@link CategoryService}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryValidator categoryValidator;

    private CategoryService categoryService;

    @BeforeEach
    void setUp() {
        final StaticMessageSource messages = new StaticMessageSource();
        messages.setUseCodeAsDefaultMessage(true);
        categoryService = new CategoryService(categoryRepository, productRepository, categoryValidator, messages);
    }

    private static Category category(final long id, final String name) {
        return Category.builder().id(id).name(name).build();
    }

    @Test
    void createTrimsTheName() {
        when(categoryRepository.saveAndFlush(any(Category.class))).thenAnswer(call -> {
            final Category saved = call.getArgument(0);
            saved.setId(9L);
            return saved;
        });

        assertThat(categoryService.create(new CategoryRequest("  Orchids "))).satisfies(created -> {
            assertThat(created.id()).isEqualTo(9L);
            assertThat(created.name()).isEqualTo("Orchids");
        });
    }

    @Test
    void createRejectsATakenName() {
        when(categoryRepository.existsByNameIgnoreCase("gifts")).thenReturn(true);

        assertThatThrownBy(() -> categoryService.create(new CategoryRequest("gifts")))
                .isInstanceOfSatisfying(ResponseStatusException.class, error -> {
                    assertThat(error.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(error.getReason()).isEqualTo("category.name-taken");
                });
        verify(categoryRepository, never()).saveAndFlush(any());
    }

    @Test
    void aNameTakenConcurrentlyIsAConflict() {
        when(categoryRepository.saveAndFlush(any(Category.class))).thenThrow(new DataIntegrityViolationException("uk"));

        assertThatThrownBy(() -> categoryService.create(new CategoryRequest("Orchids")))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void updateRenamesAndAllowsKeepingTheSameName() {
        final Category gifts = category(5, "Gifts");
        when(categoryRepository.findById(5L)).thenReturn(Optional.of(gifts));
        when(categoryRepository.saveAndFlush(gifts)).thenReturn(gifts);

        assertThat(categoryService.update(5L, new CategoryRequest("GIFTS")).name()).isEqualTo("GIFTS");
        verify(categoryRepository).existsByNameIgnoreCaseAndIdNot("GIFTS", 5L);
    }

    @Test
    void updateRejectsANameOfAnotherCategory() {
        when(categoryRepository.findById(5L)).thenReturn(Optional.of(category(5, "Gifts")));
        when(categoryRepository.existsByNameIgnoreCaseAndIdNot("Bouquets", 5L)).thenReturn(true);

        assertThatThrownBy(() -> categoryService.update(5L, new CategoryRequest("Bouquets")))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void unknownCategoriesAreNotFound() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> categoryService.update(99L, new CategoryRequest("Orchids")))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
        assertThatThrownBy(() -> categoryService.delete(99L))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        error -> assertThat(error.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void deleteRemovesAnEmptyCategory() {
        final Category orchids = category(9, "Orchids");
        when(categoryRepository.findById(9L)).thenReturn(Optional.of(orchids));

        categoryService.delete(9L);

        verify(categoryRepository).delete(orchids);
    }

    @Test
    void deleteRefusesACategoryWithProducts() {
        when(categoryRepository.findById(5L)).thenReturn(Optional.of(category(5, "Gifts")));
        when(productRepository.existsByCategoryId(5L)).thenReturn(true);

        assertThatThrownBy(() -> categoryService.delete(5L))
                .isInstanceOfSatisfying(ResponseStatusException.class, error -> {
                    assertThat(error.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(error.getReason()).isEqualTo("category.in-use");
                });
        verify(categoryRepository, never()).delete(any());
    }
}
