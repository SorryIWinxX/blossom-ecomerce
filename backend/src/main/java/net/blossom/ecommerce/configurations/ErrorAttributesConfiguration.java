package net.blossom.ecommerce.configurations;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.boot.web.error.ErrorAttributeOptions;
import org.springframework.boot.web.servlet.error.DefaultErrorAttributes;
import org.springframework.boot.web.servlet.error.ErrorAttributes;
import org.springframework.context.MessageSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;

import lombok.extern.slf4j.Slf4j;

/**
 * Configures the error body returned by the API.
 *
 * <p>
 * Replaces Spring Boot's default error body with a stable, minimal contract: {@code {status, message}}. Stack
 * traces, paths and exception class names are never published because they leak internal details.
 * </p>
 *
 * <p>
 * The message of a {@link ResponseStatusException} with a reason is published as is, because services resolve it
 * from {@code messages.properties}. Server errors without such a reason get the generic catalog message and are
 * logged once with their full stack trace.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Slf4j
@Configuration
public class ErrorAttributesConfiguration {

    /**
     * Publishes the error attributes that follow the API contract.
     *
     * @param messageSource source of the catalog messages.
     * @return error attributes without internal details.
     */
    @Bean
    ErrorAttributes errorAttributes(final MessageSource messageSource) {
        return new ApiErrorAttributes(messageSource);
    }

    /**
     * Error attributes that follow the API contract.
     *
     * @author Daniel La Rotta
     * @version 2026-12-12
     * @since 1.0.0
     */
    static final class ApiErrorAttributes extends DefaultErrorAttributes {

        /** Name of the status field, both in Spring's attributes and in the response body. */
        static final String STATUS = "status";

        /** Name of the message field in the response body. */
        static final String MESSAGE = "message";

        /** Catalog key of the generic error message. */
        private static final String GENERIC_KEY = "error.generic";

        /** Fallback used when the catalog key is missing. */
        private static final String GENERIC_FALLBACK = "The request could not be processed.";

        /** Status code from which an error is considered a server error. */
        private static final int SERVER_ERROR_THRESHOLD = 500;

        /** Source of the catalog messages. */
        private final MessageSource messageSource;

        /**
         * Creates the error attributes.
         *
         * @param messageSource source of the catalog messages.
         */
        ApiErrorAttributes(final MessageSource messageSource) {
            this.messageSource = messageSource;
        }

        /**
         * Builds the error body with the status and the resolved message.
         *
         * @param webRequest the failed request.
         * @param options attribute options requested by Spring Boot.
         * @return the error body of the API.
         */
        @Override
        public Map<String, Object> getErrorAttributes(final WebRequest webRequest,
                final ErrorAttributeOptions options) {
            final Map<String, Object> defaults = super.getErrorAttributes(webRequest, options);
            final Throwable error = getError(webRequest);
            final int status = defaults.get(STATUS) instanceof Integer value ? value : SERVER_ERROR_THRESHOLD;

            if (status >= SERVER_ERROR_THRESHOLD && error != null) {
                log.error("Unhandled error status={} path={}", status, defaults.get("path"), error);
            }

            final Map<String, Object> body = new LinkedHashMap<>();
            body.put(STATUS, status);
            body.put(MESSAGE, resolveMessage(error, status, defaults.get("error")));
            return body;
        }

        /**
         * Chooses the published message: the service's own reason first, then the short status description for
         * client errors and, finally, the generic catalog message.
         *
         * @param error exception that caused the response, if any.
         * @param status HTTP status code.
         * @param reasonPhrase short description of the status provided by Spring Boot.
         * @return the message to publish.
         */
        private String resolveMessage(final Throwable error, final int status, final Object reasonPhrase) {
            if (error instanceof ResponseStatusException exception && exception.getReason() != null) {
                return exception.getReason();
            }
            if (status < SERVER_ERROR_THRESHOLD && reasonPhrase != null) {
                return reasonPhrase.toString();
            }
            return messageSource.getMessage(GENERIC_KEY, null, GENERIC_FALLBACK, LocaleContextHolder.getLocale());
        }
    }
}
