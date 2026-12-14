package net.blossom.ecommerce.validator.order;

import java.util.List;
import java.util.Objects;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import net.blossom.ecommerce.payloads.order.request.OrderItemRequest;
import net.blossom.ecommerce.payloads.order.request.OrderRequest;
import net.blossom.ecommerce.validator.AbstractMessageValidator;

/**
 * Validates the shape of an order: some lines, each with a product and a sensible quantity, and no product twice.
 * Whether the products exist and have stock is checked by the service under a lock.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Component
public class OrderValidator extends AbstractMessageValidator<OrderRequest> {

    /** Maximum lines of an order. */
    static final int MAX_ITEMS = 50;

    /** Maximum units of one product per order. */
    static final int MAX_QUANTITY = 99;

    /**
     * Creates the validator.
     *
     * @param messageSource source of the order messages.
     */
    public OrderValidator(final MessageSource messageSource) {
        super(messageSource);
    }

    /** Declares the rules, in the order their errors are reported. */
    @Override
    public void rules() {
        ruleFor(OrderRequest::items)
                .must(items -> items != null && !items.isEmpty() && items.size() <= MAX_ITEMS)
                .withMessage(getMessage("order.items-required", MAX_ITEMS));

        ruleFor(OrderRequest::items)
                .must(items -> items == null || items.stream().allMatch(OrderValidator::isValidItem))
                .withMessage(getMessage("order.item-invalid", MAX_QUANTITY));

        ruleFor(OrderRequest::items)
                .must(OrderValidator::hasDistinctProducts)
                .withMessage(getMessage("order.items-duplicated"));
    }

    /**
     * Checks one line.
     *
     * @param item line to check.
     * @return {@code true} if it names a product and a quantity within limits.
     */
    private static boolean isValidItem(final OrderItemRequest item) {
        return item != null && item.productId() != null && item.quantity() != null && item.quantity() >= 1
                && item.quantity() <= MAX_QUANTITY;
    }

    /**
     * Checks that no product appears twice; lines without a product are reported by the previous rule.
     *
     * @param items lines to check.
     * @return {@code true} if every product is distinct.
     */
    private static boolean hasDistinctProducts(final List<OrderItemRequest> items) {
        if (items == null) {
            return true;
        }
        final List<Long> ids = items.stream().filter(Objects::nonNull).map(OrderItemRequest::productId)
                .filter(Objects::nonNull).toList();
        return ids.stream().distinct().count() == ids.size();
    }
}
