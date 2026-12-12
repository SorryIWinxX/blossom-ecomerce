package net.blossom.ecommerce.configurations;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Locale;

import org.junit.jupiter.api.Test;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.payloads.common.response.ApiErrorResponse;

/**
 * Unit tests of {@link ApiExceptionHandler}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class ApiExceptionHandlerTest {

    private final ApiExceptionHandler handler = new ApiExceptionHandler(messageSource());

    @Test
    void serviceReasonIsPublishedAsIs() {
        assertThat(handle(new ResponseStatusException(HttpStatus.CONFLICT, "Email taken."), HttpStatus.CONFLICT))
                .isEqualTo(new ApiErrorResponse(409, "Email taken."));
    }

    @Test
    void clientErrorWithoutReasonUsesTheStatusPhrase() {
        assertThat(handle(new ResponseStatusException(HttpStatus.NOT_FOUND), HttpStatus.NOT_FOUND))
                .isEqualTo(new ApiErrorResponse(404, "Not Found"));
    }

    @Test
    void serverErrorWithoutReasonUsesTheGenericMessage() {
        assertThat(handle(new IllegalStateException("db down"), HttpStatus.INTERNAL_SERVER_ERROR))
                .isEqualTo(new ApiErrorResponse(500, "Something went wrong."));
    }

    private ApiErrorResponse handle(final Exception exception, final HttpStatus status) {
        final ResponseEntity<Object> response = handler.handleExceptionInternal(exception, null, new HttpHeaders(),
                status, new ServletWebRequest(new MockHttpServletRequest()));
        assertThat(response.getStatusCode()).isEqualTo(status);
        return (ApiErrorResponse) response.getBody();
    }

    private static StaticMessageSource messageSource() {
        final StaticMessageSource source = new StaticMessageSource();
        source.addMessage("error.generic", Locale.getDefault(), "Something went wrong.");
        return source;
    }
}
