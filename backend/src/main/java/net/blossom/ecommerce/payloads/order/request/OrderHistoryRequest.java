package net.blossom.ecommerce.payloads.order.request;

/**
 * Page of the order history to read.
 *
 * @param page zero-based page.
 * @param size orders per page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
public record OrderHistoryRequest(int page, int size) {
}
