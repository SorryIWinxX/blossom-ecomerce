package net.blossom.ecommerce.controllers.order;

import java.net.URI;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.payloads.order.request.OrderRequest;
import net.blossom.ecommerce.payloads.order.response.OrderResponse;
import net.blossom.ecommerce.services.auth.AuthenticatedUser;
import net.blossom.ecommerce.services.order.OrderService;
import net.blossom.ecommerce.utils.Constants;

/**
 * Orders of the signed-in customer.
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
}
