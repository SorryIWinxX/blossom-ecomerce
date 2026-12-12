package net.blossom.ecommerce.configurations;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Locale;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.boot.web.error.ErrorAttributeOptions;
import org.springframework.boot.web.servlet.error.ErrorAttributes;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.RequestDispatcher;

/**
 * Unit tests of the API error body built by {@link ErrorAttributesConfiguration}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class ErrorAttributesConfigurationTest {

    private static final String GENERIC = "Generic catalog message";

    private final ErrorAttributes errorAttributes = new ErrorAttributesConfiguration()
            .errorAttributes(messageSource());

    @Test
    void bodyUsesReasonOfResponseStatusException() {
        final Map<String, Object> body = attributesFor(404,
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));

        assertThat(body).containsExactly(Map.entry("status", 404), Map.entry("message", "Product not found."));
    }

    @Test
    void bodyUsesStatusPhraseForClientErrorWithoutReason() {
        final Map<String, Object> body = attributesFor(403, null);

        assertThat(body).containsEntry("message", "Forbidden");
    }

    @Test
    void bodyHidesInternalDetailsOfServerErrors() {
        final Map<String, Object> body = attributesFor(500, new IllegalStateException("SQL syntax error near ..."));

        assertThat(body).containsEntry("status", 500).containsEntry("message", GENERIC);
        assertThat(body).doesNotContainKeys("trace", "path", "exception", "error");
    }

    private Map<String, Object> attributesFor(final int status, final Exception exception) {
        final MockHttpServletRequest request = new MockHttpServletRequest();
        request.setAttribute(RequestDispatcher.ERROR_STATUS_CODE, status);
        request.setAttribute(RequestDispatcher.ERROR_REQUEST_URI, "/api/test");
        if (exception != null) {
            request.setAttribute(RequestDispatcher.ERROR_EXCEPTION, exception);
        }
        return errorAttributes.getErrorAttributes(new ServletWebRequest(request), ErrorAttributeOptions.defaults());
    }

    private static StaticMessageSource messageSource() {
        final StaticMessageSource source = new StaticMessageSource();
        source.addMessage("error.generic", Locale.getDefault(), GENERIC);
        source.addMessage("error.generic", Locale.ENGLISH, GENERIC);
        source.setUseCodeAsDefaultMessage(false);
        return source;
    }
}
