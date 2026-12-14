package net.blossom.ecommerce.services.order;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.models.order.Order;
import net.blossom.ecommerce.models.order.OrderItem;
import net.blossom.ecommerce.models.product.Product;
import net.blossom.ecommerce.models.status.Role;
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
 * Places orders and reads them back.
 *
 * <p>
 * Placing an order is one transaction: the ordered products are locked, checked, their stock is decremented and the
 * order is saved with a copy of each current price. If any product is unavailable nothing changes, and two customers
 * buying the last unit at once cannot both succeed.
 * </p>
 * <p>
 * Customers read only their own orders; administrators can open any order.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    /** Order of the history: newest first, the id breaking ties between orders placed at the same instant. */
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"));

    /** Persistence of orders. */
    private final OrderRepository orderRepository;

    /** Persistence of products, to lock and decrement their stock. */
    private final ProductRepository productRepository;

    /** Persistence of customers. */
    private final CustomerRepository customerRepository;

    /** Validates the shape of an order. */
    private final OrderValidator orderValidator;

    /** Validates the paging of the order history. */
    private final OrderHistoryValidator orderHistoryValidator;

    /** Source of the order messages. */
    private final MessageSource messageSource;

    /**
     * Places an order for the signed-in customer.
     *
     * @param customer signed-in customer.
     * @param request products and quantities.
     * @return the placed order.
     * @throws ResponseStatusException 400 if the order is malformed, 409 if a product is unavailable or does not have
     *         enough stock.
     */
    @Transactional
    public OrderResponse create(final AuthenticatedUser customer, final OrderRequest request) {
        orderValidator.validateOrThrow(request);

        final List<OrderItemRequest> lines = request.items();
        final Map<Long, Product> products = productRepository
                .findAllForUpdate(lines.stream().map(OrderItemRequest::productId).toList())
                .stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        final Order order = Order.builder()
                .customer(customerRepository.getReferenceById(customer.id()))
                .total(BigDecimal.ZERO)
                .build();
        // Check every line before taking any stock, so a failing order leaves the products untouched.
        lines.forEach(line -> checkAvailable(products.get(line.productId()), line.quantity()));
        for (final OrderItemRequest line : lines) {
            final Product product = products.get(line.productId());
            product.setStock(product.getStock() - line.quantity());
            order.addItem(OrderItem.builder()
                    .product(product)
                    .quantity(line.quantity())
                    .unitPrice(product.getPrice())
                    .build());
        }
        order.setTotal(order.getItems().stream().map(OrderItem::subtotal).reduce(BigDecimal.ZERO, BigDecimal::add));

        return OrderResponse.of(orderRepository.save(order));
    }

    /**
     * Returns a page of the signed-in customer's orders, newest first, with their items.
     *
     * @param customer signed-in customer.
     * @param request page wanted.
     * @return the page of orders.
     * @throws ResponseStatusException 400 if the paging is invalid.
     */
    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> findMine(final AuthenticatedUser customer, final OrderHistoryRequest request) {
        orderHistoryValidator.validateOrThrow(request);

        final Page<Order> page = orderRepository.findByCustomerId(customer.id(),
                PageRequest.of(request.page(), request.size(), NEWEST_FIRST));
        if (page.isEmpty()) {
            return PageResponse.of(page, OrderResponse::of);
        }
        final Map<Long, Order> withItems = orderRepository
                .findWithItemsByIdIn(page.map(Order::getId).getContent())
                .stream()
                .collect(Collectors.toMap(Order::getId, Function.identity()));
        return PageResponse.of(page, order -> OrderResponse.of(withItems.get(order.getId())));
    }

    /**
     * Returns an order with its items.
     *
     * @param user signed-in user: the customer who placed it, or an administrator.
     * @param orderId order identifier.
     * @return the order.
     * @throws ResponseStatusException 404 if it does not exist, 403 if it belongs to another customer.
     */
    @Transactional(readOnly = true)
    public OrderResponse findById(final AuthenticatedUser user, final Long orderId) {
        final Order order = orderRepository.findWithItemsById(orderId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "order.not-found"));
        if (user.role() != Role.ADMIN && !order.getCustomer().getId().equals(user.id())) {
            throw error(HttpStatus.FORBIDDEN, "order.not-yours");
        }
        return OrderResponse.of(order);
    }

    /**
     * Checks that a locked product can be sold in the requested quantity.
     *
     * @param product product, or {@code null} if it does not exist.
     * @param quantity units to sell.
     * @throws ResponseStatusException 409 if it does not exist, was removed or lacks stock.
     */
    private void checkAvailable(final Product product, final int quantity) {
        if (product == null) {
            throw conflict("order.product-missing");
        }
        if (!Boolean.TRUE.equals(product.getActive())) {
            throw conflict("order.product-unavailable", product.getName());
        }
        if (product.getStock() == 0) {
            throw conflict("order.out-of-stock", product.getName());
        }
        if (product.getStock() < quantity) {
            // The count goes twice: as a number to pick singular or plural, and as text so it is printed without grouping.
            throw conflict("order.insufficient-stock", product.getName(), product.getStock(),
                    String.valueOf(product.getStock()));
        }
    }

    /**
     * Builds a 409 error with a message for the customer.
     *
     * @param code message key.
     * @param args message arguments.
     * @return the error.
     */
    private ResponseStatusException conflict(final String code, final Object... args) {
        return error(HttpStatus.CONFLICT, code, args);
    }

    /**
     * Builds an error with a message for the user.
     *
     * @param status HTTP status.
     * @param code message key.
     * @param args message arguments.
     * @return the error.
     */
    private ResponseStatusException error(final HttpStatus status, final String code, final Object... args) {
        return new ResponseStatusException(status,
                messageSource.getMessage(code, args, LocaleContextHolder.getLocale()));
    }
}
