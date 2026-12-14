package net.blossom.ecommerce.validator.order;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import net.blossom.ecommerce.payloads.order.request.OrderHistoryRequest;
import net.blossom.ecommerce.validator.AbstractMessageValidator;

/**
 * Validates the paging of the order history.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Component
public class OrderHistoryValidator extends AbstractMessageValidator<OrderHistoryRequest> {

    /** Largest page a client may request. */
    static final int MAX_PAGE_SIZE = 20;

    /**
     * Creates the validator.
     *
     * @param messageSource source of the paging messages.
     */
    public OrderHistoryValidator(final MessageSource messageSource) {
        super(messageSource);
    }

    /** Declares the rules, in the order their errors are reported. */
    @Override
    public void rules() {
        ruleFor(OrderHistoryRequest::page)
                .must(page -> page >= 0)
                .withMessage(getMessage("search.page-invalid"));

        ruleFor(OrderHistoryRequest::size)
                .must(size -> size >= 1 && size <= MAX_PAGE_SIZE)
                .withMessage(getMessage("search.size-invalid", MAX_PAGE_SIZE));
    }
}
