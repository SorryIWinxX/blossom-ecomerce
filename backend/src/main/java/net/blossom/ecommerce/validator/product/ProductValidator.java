package net.blossom.ecommerce.validator.product;

import java.math.BigDecimal;
import java.util.Objects;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import net.blossom.ecommerce.payloads.product.request.ProductRequest;
import net.blossom.ecommerce.validator.AbstractMessageValidator;

/**
 * Validates the data of a product, with the limits of the {@code products} table. Whether the category exists is
 * checked by the service, because it needs the database.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Component
public class ProductValidator extends AbstractMessageValidator<ProductRequest> {

    /** Maximum length of a name. */
    static final int NAME_MAX = 120;

    /** Maximum length of a description. */
    static final int DESCRIPTION_MAX = 1000;

    /** Maximum length of an image URL. */
    static final int IMAGE_URL_MAX = 500;

    /** Exclusive upper bound of a price, from {@code numeric(12, 2)}. */
    static final BigDecimal PRICE_LIMIT = new BigDecimal("10000000000");

    /** Decimals allowed in a price. */
    private static final int PRICE_SCALE = 2;

    /**
     * Creates the validator.
     *
     * @param messageSource source of the catalog messages.
     */
    public ProductValidator(final MessageSource messageSource) {
        super(messageSource);
    }

    /** Declares the rules, in the order their errors are reported. */
    @Override
    public void rules() {
        ruleFor(ProductRequest::name)
                .must(name -> name != null && !name.isBlank() && name.trim().length() <= NAME_MAX)
                .withMessage(getMessage("product.name-required", NAME_MAX));

        ruleFor(ProductRequest::description)
                .must(description -> description == null || description.trim().length() <= DESCRIPTION_MAX)
                .withMessage(getMessage("product.description-length", DESCRIPTION_MAX));

        ruleFor(ProductRequest::price)
                .must(ProductValidator::isValidPrice)
                .withMessage(getMessage("product.price-invalid", PRICE_LIMIT.toPlainString()));

        ruleFor(ProductRequest::stock)
                .must(stock -> stock != null && stock >= 0)
                .withMessage(getMessage("product.stock-invalid"));

        ruleFor(ProductRequest::imageUrl)
                .must(ProductValidator::isValidImageUrl)
                .withMessage(getMessage("product.image-url-invalid", IMAGE_URL_MAX));

        ruleFor(ProductRequest::categoryId)
                .must(Objects::nonNull)
                .withMessage(getMessage("product.category-required"));
    }

    /**
     * Checks a price: positive, at most 2 decimals and within the column.
     *
     * @param price price to check.
     * @return {@code true} if it can be stored.
     */
    private static boolean isValidPrice(final BigDecimal price) {
        return price != null
                && price.signum() > 0
                && price.stripTrailingZeros().scale() <= PRICE_SCALE
                && price.compareTo(PRICE_LIMIT) < 0;
    }

    /**
     * Checks an optional image URL.
     *
     * @param url URL to check.
     * @return {@code true} if absent, or an http(s) URL that fits the column.
     */
    private static boolean isValidImageUrl(final String url) {
        if (url == null || url.isBlank()) {
            return true;
        }
        final String trimmed = url.trim();
        return trimmed.length() <= IMAGE_URL_MAX && (trimmed.startsWith("https://") || trimmed.startsWith("http://"));
    }
}
