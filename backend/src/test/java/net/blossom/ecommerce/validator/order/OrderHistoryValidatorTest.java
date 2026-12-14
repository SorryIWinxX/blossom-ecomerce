package net.blossom.ecommerce.validator.order;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.payloads.order.request.OrderHistoryRequest;

/**
 * Unit tests of {@link OrderHistoryValidator} with the real message catalog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
class OrderHistoryValidatorTest {

    private static final ResourceBundleMessageSource MESSAGES = new ResourceBundleMessageSource();

    static {
        MESSAGES.setBasename("messages");
        MESSAGES.setFallbackToSystemLocale(false);
    }

    private final OrderHistoryValidator validator = new OrderHistoryValidator(MESSAGES);

    @Test
    void validPagesPass() {
        assertThatCode(() -> validator.validateOrThrow(new OrderHistoryRequest(0, 1))).doesNotThrowAnyException();
        assertThatCode(() -> validator.validateOrThrow(new OrderHistoryRequest(3, 20))).doesNotThrowAnyException();
    }

    @Test
    void pagesCannotBeNegative() {
        assertThatThrownBy(() -> validator.validateOrThrow(new OrderHistoryRequest(-1, 10)))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Page must be 0 or more.");
    }

    @Test
    void pageSizesGoFromOneToTwenty() {
        assertThatThrownBy(() -> validator.validateOrThrow(new OrderHistoryRequest(0, 0)))
                .hasMessageContaining("Page size must be between 1 and 20.");
        assertThatThrownBy(() -> validator.validateOrThrow(new OrderHistoryRequest(0, 21)))
                .hasMessageContaining("Page size must be between 1 and 20.");
    }
}
