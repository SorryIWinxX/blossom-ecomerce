package net.blossom.ecommerce.controllers.order;

import java.net.URI;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.common.response.PageResponse;
import net.blossom.ecommerce.payloads.order.request.OrderHistoryRequest;
import net.blossom.ecommerce.payloads.order.request.OrderRequest;
import net.blossom.ecommerce.payloads.order.response.OrderResponse;
import net.blossom.ecommerce.services.auth.AuthenticatedUser;
import net.blossom.ecommerce.services.order.OrderService;
import net.blossom.ecommerce.utils.Constants;

/**
 * Placing orders and reading the order history.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@Tag(name = "Orders", description = "Placing and reading orders")
@RestController
@RequestMapping(path = Constants.ORDERS_PATH, produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class OrderController {

    /** Order use cases. */
    private final OrderService orderService;

    /**
     * Places an order.
     *
     * @param principal signed-in customer.
     * @param request products and quantities.
     * @return 201 with the order and its location.
     */
    @Operation(summary = "Place an order (customer)",
            description = "Charges the current prices and takes the stock. 400 if malformed, 409 if a product is "
                    + "unavailable or short of stock, 403 for administrators.")
    @PreAuthorize(Constants.CUSTOMER_ONLY)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<OrderResponse> create(
            @Parameter(hidden = true) @AuthenticationPrincipal final AuthenticatedUser principal,
            @RequestBody final OrderRequest request) {
        final OrderResponse created = orderService.create(principal, request);
        return ResponseEntity.created(URI.create(Constants.ORDERS_PATH + "/" + created.id())).body(created);
    }

    /**
     * Returns the signed-in customer's orders.
     *
     * @param principal signed-in customer.
     * @param page zero-based page.
     * @param size orders per page.
     * @return 200 with the page of orders, newest first.
     */
    @Operation(summary = "My orders (customer)",
            description = "The signed-in customer's orders with their items, newest first. 400 if the paging is "
                    + "invalid, 403 for administrators.")
    @PreAuthorize(Constants.CUSTOMER_ONLY)
    @GetMapping("/me")
    public ResponseEntity<PageResponse<OrderResponse>> findMine(
            @Parameter(hidden = true) @AuthenticationPrincipal final AuthenticatedUser principal,
            @Parameter(description = "Zero-based page", example = "0")
            @RequestParam(defaultValue = "0") final int page,
            @Parameter(description = "Orders per page, 1 to 20", example = "10")
            @RequestParam(defaultValue = "10") final int size) {
        return ResponseEntity.ok(orderService.findMine(principal, new OrderHistoryRequest(page, size)));
    }

    /**
     * Returns an order.
     *
     * @param principal signed-in user.
     * @param orderId order identifier.
     * @return 200 with the order.
     */
    @Operation(summary = "Order detail",
            description = "An order with its items, for the customer who placed it or an administrator. 403 if it "
                    + "belongs to another customer, 404 if it does not exist.")
    @GetMapping("/{order-id}")
    public ResponseEntity<OrderResponse> findById(
            @Parameter(hidden = true) @AuthenticationPrincipal final AuthenticatedUser principal,
            @PathVariable("order-id") final Long orderId) {
        return ResponseEntity.ok(orderService.findById(principal, orderId));
    }
}
