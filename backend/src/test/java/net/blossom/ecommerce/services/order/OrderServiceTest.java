package net.blossom.ecommerce.services.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.models.order.Order;
import net.blossom.ecommerce.models.order.OrderItem;
import net.blossom.ecommerce.models.product.Category;
import net.blossom.ecommerce.models.product.Product;
import net.blossom.ecommerce.models.status.OrderStatus;
import net.blossom.ecommerce.models.status.Role;
import net.blossom.ecommerce.models.user.Customer;
import net.blossom.ecommerce.payloads.common.response.PageResponse;
import net.blossom.ecommerce.payloads.order.request.OrderHistoryRequest;
import net.blossom.ecommerce.payloads.order.request.OrderItemRequest;
import net.blossom.ecommerce.payloads.order.request.OrderRequest;
import net.blossom.ecommerce.payloads.order.response.OrderResponse;
import net.blossom.ecommerce.repositories.order.OrderRepository;
import net.blossom.ecommerce.repositories.product.ProductRepository;
import net.blossom.ecommerce.repositories.user.CustomerRepository;
import net.blossom.ecommerce.services.auth.AuthenticatedUser;
import net.blossom.ecommerce.validator.order.OrderHistoryValidator;
import net.blossom.ecommerce.validator.order.OrderValidator;

/**
 * Unit tests of {@link OrderService}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    private static final AuthenticatedUser CUSTOMER = new AuthenticatedUser(2L, "customer@blossom.net", Role.CUSTOMER);

    private static final AuthenticatedUser ADMIN = new AuthenticatedUser(1L, "admin@blossom.net", Role.ADMIN);

    private static final Category GIFTS = Category.builder().id(5L).name("Gifts").build();

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private OrderValidator orderValidator;

    @Mock
    private OrderHistoryValidator orderHistoryValidator;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        final StaticMessageSource messages = new StaticMessageSource();
        messages.setUseCodeAsDefaultMessage(true);
        orderService = new OrderService(orderRepository, productRepository, customerRepository, orderValidator,
                orderHistoryValidator, messages);
    }

    private static Product product(final long id, final String name, final String price, final int stock,
            final boolean active) {
        return Product.builder().id(id).name(name).price(new BigDecimal(price)).stock(stock).active(active)
                .category(GIFTS).build();
    }

    private static OrderRequest order(final OrderItemRequest... items) {
        return new OrderRequest(List.of(items));
    }

    private void assertConflict(final OrderRequest request, final String code) {
        assertThatThrownBy(() -> orderService.create(CUSTOMER, request))
                .isInstanceOfSatisfying(ResponseStatusException.class, error -> {
                    assertThat(error.getStatusCode()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(error.getReason()).isEqualTo(code);
                });
        verify(orderRepository, never()).save(any());
    }

    @Test
    void placesTheOrderWithCurrentPricesAndTakesTheStock() {
        final Product roses = product(1, "Roses", "59.90", 10, true);
        final Product vase = product(2, "Vase", "26.00", 3, true);
        final Customer customer = Customer.builder().id(2L).build();
        when(productRepository.findAllForUpdate(List.of(1L, 2L))).thenReturn(List.of(roses, vase));
        when(customerRepository.getReferenceById(2L)).thenReturn(customer);
        when(orderRepository.save(any(Order.class))).thenAnswer(call -> {
            final Order saved = call.getArgument(0);
            saved.setId(7L);
            return saved;
        });

        final OrderResponse placed = orderService.create(CUSTOMER,
                order(new OrderItemRequest(1L, 2), new OrderItemRequest(2L, 3)));

        assertThat(placed.id()).isEqualTo(7L);
        assertThat(placed.status()).isEqualTo(OrderStatus.PENDING);
        assertThat(placed.total()).isEqualByComparingTo("197.80");
        assertThat(placed.items()).extracting("productName", "quantity").containsExactly(
                org.assertj.core.groups.Tuple.tuple("Roses", 2), org.assertj.core.groups.Tuple.tuple("Vase", 3));
        assertThat(placed.items().get(0).subtotal()).isEqualByComparingTo("119.80");
        assertThat(roses.getStock()).isEqualTo(8);
        assertThat(vase.getStock()).isZero();
    }

    @Test
    void missingProductsAreAConflict() {
        when(productRepository.findAllForUpdate(List.of(99L))).thenReturn(List.of());

        assertConflict(order(new OrderItemRequest(99L, 1)), "order.product-missing");
    }

    @Test
    void removedProductsAreAConflict() {
        when(productRepository.findAllForUpdate(List.of(1L))).thenReturn(List.of(product(1, "Roses", "10", 5, false)));

        assertConflict(order(new OrderItemRequest(1L, 1)), "order.product-unavailable");
    }

    @Test
    void productsWithoutStockAreAConflict() {
        when(productRepository.findAllForUpdate(List.of(1L))).thenReturn(List.of(product(1, "Vase", "10", 0, true)));

        assertConflict(order(new OrderItemRequest(1L, 1)), "order.out-of-stock");
    }

    @Test
    void ordersAboveTheStockAreAConflictAndTakeNothing() {
        final Product roses = product(1, "Roses", "10", 5, true);
        final Product vase = product(2, "Vase", "10", 2, true);
        when(productRepository.findAllForUpdate(List.of(1L, 2L))).thenReturn(List.of(roses, vase));

        assertConflict(order(new OrderItemRequest(1L, 1), new OrderItemRequest(2L, 3)), "order.insufficient-stock");
        assertThat(roses.getStock()).isEqualTo(5);
    }

    /**
     * Builds a placed order of a customer with one line.
     *
     * @param id order identifier.
     * @param customerId customer that placed it.
     * @return the order.
     */
    private static Order placed(final long id, final long customerId) {
        final Order order = Order.builder()
                .id(id)
                .createdAt(Instant.parse("2026-12-13T10:00:00Z"))
                .customer(Customer.builder().id(customerId).build())
                .total(new BigDecimal("26.00"))
                .build();
        order.addItem(OrderItem.builder()
                .product(product(2, "Vase", "26.00", 3, true))
                .quantity(1)
                .unitPrice(new BigDecimal("26.00"))
                .build());
        return order;
    }

    @Test
    void theHistoryKeepsThePageOrderAndLoadsItsItems() {
        final Pageable pageable = PageRequest.of(0, 10);
        final Order newer = placed(9, 2);
        final Order older = placed(4, 2);
        when(orderRepository.findByCustomerId(eq(2L), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(newer, older), pageable, 2));
        // Loaded in another order on purpose: the page decides the order.
        when(orderRepository.findWithItemsByIdIn(List.of(9L, 4L))).thenReturn(List.of(older, newer));

        final PageResponse<OrderResponse> page = orderService.findMine(CUSTOMER, new OrderHistoryRequest(0, 10));

        verify(orderHistoryValidator).validateOrThrow(new OrderHistoryRequest(0, 10));
        assertThat(page.content()).extracting(OrderResponse::id).containsExactly(9L, 4L);
        assertThat(page.totalElements()).isEqualTo(2);
        assertThat(page.content().get(0).items().get(0).category().name()).isEqualTo("Gifts");
    }

    @Test
    void anEmptyHistoryNeedsNoSecondQuery() {
        when(orderRepository.findByCustomerId(eq(2L), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 10), 0));

        final PageResponse<OrderResponse> page = orderService.findMine(CUSTOMER, new OrderHistoryRequest(0, 10));

        assertThat(page.content()).isEmpty();
        verify(orderRepository, never()).findWithItemsByIdIn(any());
    }

    @Test
    void customersOpenTheirOwnOrders() {
        when(orderRepository.findWithItemsById(9L)).thenReturn(Optional.of(placed(9, 2)));

        assertThat(orderService.findById(CUSTOMER, 9L).items()).hasSize(1);
    }

    @Test
    void administratorsOpenAnyOrder() {
        when(orderRepository.findWithItemsById(9L)).thenReturn(Optional.of(placed(9, 3)));

        assertThat(orderService.findById(ADMIN, 9L).id()).isEqualTo(9L);
    }

    @Test
    void ordersOfOtherCustomersAreForbidden() {
        when(orderRepository.findWithItemsById(9L)).thenReturn(Optional.of(placed(9, 3)));

        assertThatThrownBy(() -> orderService.findById(CUSTOMER, 9L))
                .isInstanceOfSatisfying(ResponseStatusException.class, error -> {
                    assertThat(error.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
                    assertThat(error.getReason()).isEqualTo("order.not-yours");
                });
    }

    @Test
    void missingOrdersAreNotFound() {
        when(orderRepository.findWithItemsById(9L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.findById(CUSTOMER, 9L))
                .isInstanceOfSatisfying(ResponseStatusException.class, error -> {
                    assertThat(error.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
                    assertThat(error.getReason()).isEqualTo("order.not-found");
                });
    }
}
