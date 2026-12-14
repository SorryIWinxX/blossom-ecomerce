package net.blossom.ecommerce.validator.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

import org.junit.jupiter.api.Test;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.payloads.order.request.OrderItemRequest;
import net.blossom.ecommerce.payloads.order.request.OrderRequest;

/**
 * Unit tests of {@link OrderValidator} with the real message catalog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
class OrderValidatorTest {

    private static final ResourceBundleMessageSource MESSAGES = new ResourceBundleMessageSource();

    static {
        MESSAGES.setBasename("messages");
        MESSAGES.setFallbackToSystemLocale(false);
    }

    private final OrderValidator validator = new OrderValidator(MESSAGES);

    private static OrderRequest order(final OrderItemRequest... items) {
        return new OrderRequest(new ArrayList<>(List.of(items)));
    }

    private void assertRejected(final OrderRequest request, final String message) {
        assertThatThrownBy(() -> validator.validateOrThrow(request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining(message);
    }

    @Test
    void validOrdersPass() {
        assertThatCode(() -> validator.validateOrThrow(order(new OrderItemRequest(1L, 1), new OrderItemRequest(2L, 99))))
                .doesNotThrowAnyException();
    }

    @Test
    void ordersNeedBetweenOneAndFiftyLines() {
        final String message = "Add at least one product to the order, and at most 50.";
        assertRejected(new OrderRequest(null), message);
        assertRejected(order(), message);

        final List<OrderItemRequest> tooMany = new ArrayList<>();
        for (long id = 1; id <= 51; id++) {
            tooMany.add(new OrderItemRequest(id, 1));
        }
        assertRejected(new OrderRequest(tooMany), message);
    }

    @Test
    void everyLineNeedsAProductAndAQuantityWithinLimits() {
        final String message = "Every item needs a product and a quantity between 1 and 99.";
        assertRejected(order(new OrderItemRequest(null, 1)), message);
        assertRejected(order(new OrderItemRequest(1L, null)), message);
        assertRejected(order(new OrderItemRequest(1L, 0)), message);
        assertRejected(order(new OrderItemRequest(1L, 100)), message);
        assertRejected(new OrderRequest(Collections.singletonList(null)), message);
    }

    @Test
    void productsCannotRepeat() {
        assertRejected(order(new OrderItemRequest(1L, 1), new OrderItemRequest(1L, 2)),
                "Each product can appear only once in an order.");
    }

    @Test
    void stockMessagesUseSingularAndPlural() {
        assertThat(MESSAGES.getMessage("order.insufficient-stock", new Object[] {"Snake Plant", 1, "1"}, Locale.ENGLISH))
                .isEqualTo("Only 1 unit of Snake Plant is left.");
        assertThat(MESSAGES.getMessage("order.insufficient-stock", new Object[] {"Snake Plant", 1200, "1200"}, Locale.ENGLISH))
                .isEqualTo("Only 1200 units of Snake Plant are left.");
    }
}
