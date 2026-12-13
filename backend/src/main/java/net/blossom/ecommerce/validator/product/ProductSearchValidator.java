package net.blossom.ecommerce.validator.product;

import java.math.BigDecimal;
import java.util.Set;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import net.blossom.ecommerce.payloads.product.request.ProductSearchRequest;
import net.blossom.ecommerce.validator.AbstractMessageValidator;

/**
 * Validates the paging, price range and sort of a catalog search.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Component
public class ProductSearchValidator extends AbstractMessageValidator<ProductSearchRequest> {

    /** Largest page a client may request. */
    public static final int MAX_PAGE_SIZE = 48;

    /** Accepted sort values: a whitelist, so clients cannot sort by arbitrary (or internal) columns. */
    public static final Set<String> SORTS = Set.of("name,asc", "name,desc", "price,asc", "price,desc",
            "createdAt,desc");

    /**
     * Creates the validator.
     *
     * @param messageSource source of the catalog messages.
     */
    public ProductSearchValidator(final MessageSource messageSource) {
        super(messageSource);
    }

    /** Declares the rules, in the order their errors are reported. */
    @Override
    public void rules() {
        ruleFor(ProductSearchRequest::page)
                .must(page -> page >= 0)
                .withMessage(getMessage("search.page-invalid"));

        ruleFor(ProductSearchRequest::size)
                .must(size -> size >= 1 && size <= MAX_PAGE_SIZE)
                .withMessage(getMessage("search.size-invalid", MAX_PAGE_SIZE));

        ruleFor(request -> request)
                .must(request -> isNotNegative(request.minPrice()) && isNotNegative(request.maxPrice()))
                .withMessage(getMessage("search.price-invalid"));

        ruleFor(request -> request)
                .must(request -> request.minPrice() == null || request.maxPrice() == null
                        || request.minPrice().compareTo(request.maxPrice()) <= 0)
                .withMessage(getMessage("search.price-range-invalid"));

        ruleFor(ProductSearchRequest::sort)
                .must(SORTS::contains)
                .withMessage(getMessage("search.sort-invalid", String.join(" | ", SORTS.stream().sorted().toList())));
    }

    /**
     * Checks an optional price bound.
     *
     * @param price bound to check.
     * @return {@code true} if absent or not negative.
     */
    private static boolean isNotNegative(final BigDecimal price) {
        return price == null || price.signum() >= 0;
    }
}
