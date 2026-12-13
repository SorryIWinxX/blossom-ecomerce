package net.blossom.ecommerce.validator.product;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;

import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.payloads.product.request.CategoryRequest;
import net.blossom.ecommerce.payloads.product.request.ProductRequest;
import net.blossom.ecommerce.payloads.product.request.ProductSearchRequest;

/**
 * Unit tests of {@link ProductValidator}, {@link ProductSearchValidator} and {@link CategoryValidator} with the real message catalog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class ProductValidatorsTest {

    private static final ResourceBundleMessageSource MESSAGES = new ResourceBundleMessageSource();

    static {
        MESSAGES.setBasename("messages");
        MESSAGES.setFallbackToSystemLocale(false);
    }

    private final ProductValidator productValidator = new ProductValidator(MESSAGES);
    private final ProductSearchValidator searchValidator = new ProductSearchValidator(MESSAGES);
    private final CategoryValidator categoryValidator = new CategoryValidator(MESSAGES);

    private static ProductRequest product(final String name, final String price, final Integer stock,
            final String imageUrl) {
        return new ProductRequest(name, "Description", price == null ? null : new BigDecimal(price), stock, imageUrl,
                1L);
    }

    private static ProductSearchRequest search(final String min, final String max, final int page, final int size,
            final String sort) {
        return new ProductSearchRequest(null, null, min == null ? null : new BigDecimal(min),
                max == null ? null : new BigDecimal(max), page, size, sort);
    }

    @Test
    void validProductPasses() {
        assertThatCode(() -> productValidator.validateOrThrow(
                product("Orchid", "39.90", 0, "https://example.com/orchid.jpg"))).doesNotThrowAnyException();
        assertThatCode(() -> productValidator.validateOrThrow(product("Orchid", "39.9", 5, " ")))
                .doesNotThrowAnyException();
    }

    @Test
    void productNeedsANameThatFits() {
        assertRejected(() -> productValidator.validateOrThrow(product(" ", "10", 1, null)),
                "Name is required and can have at most 120 characters.");
        assertRejected(() -> productValidator.validateOrThrow(product("a".repeat(121), "10", 1, null)),
                "Name is required and can have at most 120 characters.");
    }

    @Test
    void productDescriptionMustFit() {
        assertRejected(() -> productValidator.validateOrThrow(
                new ProductRequest("Orchid", "a".repeat(1001), BigDecimal.TEN, 1, null, 1L)),
                "Description can have at most 1000 characters.");
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "-1", "1.999", "10000000000"})
    void productPriceMustBePositiveWithTwoDecimals(final String price) {
        assertRejected(() -> productValidator.validateOrThrow(product("Orchid", price, 1, null)),
                "Price must be greater than 0, with at most 2 decimals and below 10000000000.");
    }

    @Test
    void productPriceAndStockAreRequired() {
        assertRejected(() -> productValidator.validateOrThrow(product("Orchid", null, 1, null)),
                "Price must be greater than 0, with at most 2 decimals and below 10000000000.");
        assertRejected(() -> productValidator.validateOrThrow(product("Orchid", "10", null, null)),
                "Stock must be a whole number of 0 or more.");
        assertRejected(() -> productValidator.validateOrThrow(product("Orchid", "10", -1, null)),
                "Stock must be a whole number of 0 or more.");
    }

    @Test
    void productImageMustBeAnHttpUrl() {
        assertRejected(() -> productValidator.validateOrThrow(product("Orchid", "10", 1, "ftp://x/y.png")),
                "Image URL must start with http:// or https:// and have at most 500 characters.");
        assertRejected(() -> productValidator.validateOrThrow(
                product("Orchid", "10", 1, "https://x.com/" + "a".repeat(500))),
                "Image URL must start with http:// or https:// and have at most 500 characters.");
    }

    @Test
    void productNeedsACategory() {
        assertRejected(() -> productValidator.validateOrThrow(
                new ProductRequest("Orchid", null, BigDecimal.TEN, 1, null, null)), "Category is required.");
    }

    @Test
    void validSearchPasses() {
        assertThatCode(() -> searchValidator.validateOrThrow(search("10", "10", 0, 48, "price,desc")))
                .doesNotThrowAnyException();
        assertThatCode(() -> searchValidator.validateOrThrow(search(null, null, 3, 1, "createdAt,desc")))
                .doesNotThrowAnyException();
    }

    @Test
    void searchRejectsInvalidPaging() {
        assertRejected(() -> searchValidator.validateOrThrow(search(null, null, -1, 12, "name,asc")),
                "Page must be 0 or more.");
        assertRejected(() -> searchValidator.validateOrThrow(search(null, null, 0, 0, "name,asc")),
                "Page size must be between 1 and 48.");
        assertRejected(() -> searchValidator.validateOrThrow(search(null, null, 0, 49, "name,asc")),
                "Page size must be between 1 and 48.");
    }

    @Test
    void searchRejectsInvalidPrices() {
        assertRejected(() -> searchValidator.validateOrThrow(search("-1", null, 0, 12, "name,asc")),
                "Prices must be 0 or more.");
        assertRejected(() -> searchValidator.validateOrThrow(search(null, "-5", 0, 12, "name,asc")),
                "Prices must be 0 or more.");
        assertRejected(() -> searchValidator.validateOrThrow(search("50", "20", 0, 12, "name,asc")),
                "The minimum price cannot be greater than the maximum price.");
    }

    @Test
    void searchOnlyAcceptsWhitelistedSorts() {
        assertRejected(() -> searchValidator.validateOrThrow(search(null, null, 0, 12, "passwordHash,asc")),
                "Sort must be one of: createdAt,desc | name,asc | name,desc | price,asc | price,desc.");
    }

    private static void assertRejected(final ThrowingCallable call, final String message) {
        assertThatThrownBy(call)
                .isInstanceOf(ResponseStatusException.class)
                .hasFieldOrPropertyWithValue("reason", message);
    }

    @Test
    void categoryNamesAreRequiredAndFitTheColumn() {
        assertThatCode(() -> categoryValidator.validateOrThrow(new CategoryRequest(" Orchids "))).doesNotThrowAnyException();
        assertThatCode(() -> categoryValidator.validateOrThrow(new CategoryRequest("x".repeat(80))))
                .doesNotThrowAnyException();

        for (final String invalid : new String[] {null, "  ", "x".repeat(81)}) {
            assertThatThrownBy(() -> categoryValidator.validateOrThrow(new CategoryRequest(invalid)))
                    .isInstanceOf(ResponseStatusException.class)
                    .hasMessageContaining("Category name is required and can have at most 80 characters.");
        }
    }
}
