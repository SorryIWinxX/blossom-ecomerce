package net.blossom.ecommerce.configurations;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.Nullable;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.blossom.ecommerce.payloads.common.response.ApiErrorResponse;

/**
 * Answers the errors raised inside Spring MVC (service {@link ResponseStatusException}s and the framework's own
 * exceptions, such as malformed JSON) with the {@link ApiErrorResponse} body.
 *
 * <p>
 * Errors raised outside MVC still go through {@link ErrorAttributesConfiguration}, and security rejections through
 * {@link SecurityErrorHandler}, so every error of the API has the same shape. Security exceptions thrown by
 * {@code @PreAuthorize} are deliberately not handled here: they must reach the security chain.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    /** Catalog key of the generic error message. */
    private static final String GENERIC_KEY = "error.generic";

    /** Source of the catalog messages. */
    private final MessageSource messageSource;

    /**
     * Replaces the default problem detail body with {@link ApiErrorResponse}.
     *
     * @param exception handled exception.
     * @param body body proposed by Spring, ignored.
     * @param headers headers proposed by Spring.
     * @param statusCode status of the response.
     * @param request current request.
     * @return the error response.
     */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(final Exception exception, @Nullable final Object body,
            final HttpHeaders headers, final HttpStatusCode statusCode, final WebRequest request) {
        if (statusCode.is5xxServerError()) {
            log.error("Unhandled error status={}", statusCode.value(), exception);
        }
        return ResponseEntity.status(statusCode)
                .headers(headers)
                .contentType(MediaType.APPLICATION_JSON)
                .body(new ApiErrorResponse(statusCode.value(), resolveMessage(exception, statusCode)));
    }

    /**
     * Chooses the published message: the service's own reason first, then the short status description for client
     * errors and, finally, the generic catalog message.
     *
     * @param exception handled exception.
     * @param statusCode status of the response.
     * @return the message to publish.
     */
    private String resolveMessage(final Exception exception, final HttpStatusCode statusCode) {
        if (exception instanceof ResponseStatusException statusException && statusException.getReason() != null) {
            return statusException.getReason();
        }
        final HttpStatus status = HttpStatus.resolve(statusCode.value());
        if (statusCode.is4xxClientError() && status != null) {
            return status.getReasonPhrase();
        }
        return messageSource.getMessage(GENERIC_KEY, null, LocaleContextHolder.getLocale());
    }
}
