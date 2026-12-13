package net.blossom.ecommerce.services.product;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.models.product.Category;
import net.blossom.ecommerce.models.product.Product;
import net.blossom.ecommerce.payloads.common.response.PageResponse;
import net.blossom.ecommerce.payloads.product.request.ProductRequest;
import net.blossom.ecommerce.payloads.product.request.ProductSearchRequest;
import net.blossom.ecommerce.payloads.product.response.ProductResponse;
import net.blossom.ecommerce.repositories.product.CategoryRepository;
import net.blossom.ecommerce.repositories.product.ProductRepository;
import net.blossom.ecommerce.validator.product.ProductSearchValidator;
import net.blossom.ecommerce.validator.product.ProductValidator;

/**
 * Unit tests of {@link ProductService}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    private static final Category BOUQUETS = Category.builder().id(1L).name("Bouquets").build();

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductValidator productValidator;

    @Mock
    private ProductSearchValidator productSearchValidator;

    private ProductService productService;

    @BeforeEach
    void setUp() {
        final StaticMessageSource messages = new StaticMessageSource();
        messages.setUseCodeAsDefaultMessage(true);
        productService = new ProductService(productRepository, categoryRepository, productValidator,
                productSearchValidator, messages);
    }

    @Test
    @SuppressWarnings("unchecked")
    void searchPagesAndSortsWithATieBreaker() {
        final ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
        when(productRepository.findAll(any(Specification.class), pageable.capture()))
                .thenReturn(new PageImpl<>(List.of(rose()), Pageable.ofSize(12), 13));

        final PageResponse<ProductResponse> page = productService.search(
                new ProductSearchRequest("rose", 1L, BigDecimal.ONE, BigDecimal.TEN, 0, 12, "price,desc"));

        assertThat(pageable.getValue().getSort())
                .isEqualTo(Sort.by(Sort.Direction.DESC, "price").and(Sort.by("id")));
        assertThat(page.totalElements()).isEqualTo(13);
        assertThat(page.totalPages()).isEqualTo(2);
        assertThat(page.content()).extracting(ProductResponse::name).containsExactly("Red Roses");
        assertThat(page.content().getFirst().category().name()).isEqualTo("Bouquets");
    }

    @Test
    void findByIdReturnsActiveProductOrNotFound() {
        when(productRepository.findByIdAndActiveTrue(7L)).thenReturn(Optional.of(rose()));
        when(productRepository.findByIdAndActiveTrue(8L)).thenReturn(Optional.empty());

        assertThat(productService.findById(7L).price()).isEqualByComparingTo("59.90");
        assertStatus(() -> productService.findById(8L), HttpStatus.NOT_FOUND, "product.not-found");
    }

    @Test
    void createTrimsTextAndLinksTheCategory() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(BOUQUETS));
        when(productRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        final ProductResponse created = productService.create(
                new ProductRequest("  Orchid ", " ", new BigDecimal("39.90"), 4, " https://x.com/o.jpg ", 1L));

        assertThat(created.name()).isEqualTo("Orchid");
        assertThat(created.description()).isNull();
        assertThat(created.imageUrl()).isEqualTo("https://x.com/o.jpg");
        assertThat(created.category().id()).isEqualTo(1L);
    }

    @Test
    void createWithUnknownCategoryIsBadRequest() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());

        assertStatus(() -> productService.create(
                new ProductRequest("Orchid", null, BigDecimal.TEN, 1, null, 99L)),
                HttpStatus.BAD_REQUEST, "category.not-found");
        verify(productRepository, never()).save(any());
    }

    @Test
    void updateReplacesTheDataOfAnActiveProduct() {
        final Product rose = rose();
        when(productRepository.findByIdAndActiveTrue(7L)).thenReturn(Optional.of(rose));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(BOUQUETS));

        productService.update(7L, new ProductRequest("White Roses", "Fresh", new BigDecimal("49.00"), 3, null, 1L));

        assertThat(rose.getName()).isEqualTo("White Roses");
        assertThat(rose.getDescription()).isEqualTo("Fresh");
        assertThat(rose.getStock()).isEqualTo(3);
    }

    @Test
    void deleteHidesTheProductAndUnknownIdsAreNotFound() {
        final Product rose = rose();
        when(productRepository.findByIdAndActiveTrue(7L)).thenReturn(Optional.of(rose));
        when(productRepository.findByIdAndActiveTrue(8L)).thenReturn(Optional.empty());

        productService.delete(7L);

        assertThat(rose.getActive()).isFalse();
        assertStatus(() -> productService.delete(8L), HttpStatus.NOT_FOUND, "product.not-found");
    }

    private static Product rose() {
        return Product.builder().id(7L).name("Red Roses").price(new BigDecimal("59.90")).stock(40).category(BOUQUETS)
                .build();
    }

    private static void assertStatus(final org.assertj.core.api.ThrowableAssert.ThrowingCallable call,
            final HttpStatus status, final String reason) {
        assertThatThrownBy(call).isInstanceOfSatisfying(ResponseStatusException.class, exception -> {
            assertThat(exception.getStatusCode()).isEqualTo(status);
            assertThat(exception.getReason()).isEqualTo(reason);
        });
    }
}
