package net.blossom.ecommerce.configurations;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Locale;

import org.junit.jupiter.api.Test;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.InsufficientAuthenticationException;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Unit tests of {@link SecurityErrorHandler}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class SecurityErrorHandlerTest {

    private final SecurityErrorHandler handler = new SecurityErrorHandler(new ObjectMapper(), messageSource());

    @Test
    void unauthenticatedRequestGetsJsonUnauthorizedBody() throws Exception {
        final MockHttpServletResponse response = new MockHttpServletResponse();

        handler.commence(new MockHttpServletRequest(), response, new InsufficientAuthenticationException("none"));

        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(response.getContentType()).startsWith("application/json");
        assertThat(response.getContentAsString()).isEqualTo("{\"status\":401,\"message\":\"Sign in first.\"}");
    }

    @Test
    void deniedRequestGetsJsonForbiddenBody() throws Exception {
        final MockHttpServletResponse response = new MockHttpServletResponse();

        handler.handle(new MockHttpServletRequest(), response, new AccessDeniedException("denied"));

        assertThat(response.getStatus()).isEqualTo(403);
        assertThat(response.getContentAsString()).isEqualTo("{\"status\":403,\"message\":\"Not allowed.\"}");
    }

    private static StaticMessageSource messageSource() {
        final StaticMessageSource source = new StaticMessageSource();
        source.addMessage(SecurityErrorHandler.UNAUTHORIZED_KEY, Locale.getDefault(), "Sign in first.");
        source.addMessage(SecurityErrorHandler.FORBIDDEN_KEY, Locale.getDefault(), "Not allowed.");
        return source;
    }
}
