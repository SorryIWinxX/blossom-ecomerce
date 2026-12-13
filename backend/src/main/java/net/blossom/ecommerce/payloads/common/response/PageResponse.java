package net.blossom.ecommerce.payloads.common.response;

import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Page;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * One page of results. A stable contract of its own, instead of serialising Spring's {@link Page}, whose JSON
 * shape is not guaranteed between versions.
 *
 * @param content items of the page.
 * @param page zero-based page number.
 * @param size requested page size.
 * @param totalElements number of items across all pages.
 * @param totalPages number of pages.
 * @param <T> type of the items.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "pageResponse", description = "One page of results.")
public record PageResponse<T>(
        @Schema(description = "Items of the page") List<T> content,
        @Schema(description = "Zero-based page number", example = "0") int page,
        @Schema(description = "Requested page size", example = "12") int size,
        @Schema(description = "Items across all pages", example = "20") long totalElements,
        @Schema(description = "Number of pages", example = "2") int totalPages) {

    /**
     * Builds a page response from a Spring Data page.
     *
     * @param page page of entities.
     * @param mapper converts each entity to its response.
     * @param <E> type of the entities.
     * @param <T> type of the responses.
     * @return the page response.
     */
    public static <E, T> PageResponse<T> of(final Page<E> page, final Function<E, T> mapper) {
        return new PageResponse<>(page.getContent().stream().map(mapper).toList(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages());
    }
}
