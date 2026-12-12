package net.blossom.ecommerce.configurations;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

/**
 * Writes the 401 and 403 responses of the security chain with the same {@code {status, message}} body as every
 * other API error (see {@link ErrorAttributesConfiguration}).
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@RequiredArgsConstructor
public class SecurityErrorHandler implements AuthenticationEntryPoint, AccessDeniedHandler {

    /** Catalog key of the 401 message. */
    static final String UNAUTHORIZED_KEY = "auth.unauthorized";

    /** Catalog key of the 403 message. */
    static final String FORBIDDEN_KEY = "auth.forbidden";

    /** Serialises the error body. */
    private final ObjectMapper objectMapper;

    /** Source of the catalog messages. */
    private final MessageSource messageSource;

    /**
     * Answers 401 when a protected route is called without a valid token.
     *
     * @param request current request.
     * @param response current response.
     * @param exception reason the request is not authenticated.
     * @throws IOException if the body cannot be written.
     */
    @Override
    public void commence(final HttpServletRequest request, final HttpServletResponse response,
            final AuthenticationException exception) throws IOException {
        write(response, HttpStatus.UNAUTHORIZED, UNAUTHORIZED_KEY);
    }

    /**
     * Answers 403 when an authenticated user lacks the required role.
     *
     * @param request current request.
     * @param response current response.
     * @param exception reason the access was denied.
     * @throws IOException if the body cannot be written.
     */
    @Override
    public void handle(final HttpServletRequest request, final HttpServletResponse response,
            final AccessDeniedException exception) throws IOException {
        write(response, HttpStatus.FORBIDDEN, FORBIDDEN_KEY);
    }

    /**
     * Writes the error body.
     *
     * @param response current response.
     * @param status status to answer with.
     * @param messageKey catalog key of the message.
     * @throws IOException if the body cannot be written.
     */
    private void write(final HttpServletResponse response, final HttpStatus status, final String messageKey)
            throws IOException {
        final Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", status.value());
        body.put("message", messageSource.getMessage(messageKey, null, LocaleContextHolder.getLocale()));

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(response.getOutputStream(), body);
    }
}
