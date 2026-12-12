package net.blossom.ecommerce.configurations;

import java.io.IOException;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import net.blossom.ecommerce.services.auth.JwtService;

/**
 * Authenticates requests that carry a valid {@code Authorization: Bearer <token>} header.
 *
 * <p>
 * The filter never rejects a request by itself: without a valid token the request simply stays anonymous, and the
 * authorization rules of {@link SecurityConfiguration} decide whether that is enough. It is not a Spring bean on
 * purpose, so the servlet container does not register it a second time outside the security chain.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    /** Prefix of the authorization header value. */
    static final String BEARER_PREFIX = "Bearer ";

    /** Verifies the tokens. */
    private final JwtService jwtService;

    /**
     * Puts the identity of a valid token in the security context and continues the chain.
     *
     * @param request current request.
     * @param response current response.
     * @param chain rest of the filter chain.
     * @throws ServletException if a later filter fails.
     * @throws IOException if a later filter fails.
     */
    @Override
    protected void doFilterInternal(final HttpServletRequest request, final HttpServletResponse response,
            final FilterChain chain) throws ServletException, IOException {
        final String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith(BEARER_PREFIX)) {
            jwtService.verify(header.substring(BEARER_PREFIX.length()).trim()).ifPresent(user -> {
                final UsernamePasswordAuthenticationToken authentication =
                        UsernamePasswordAuthenticationToken.authenticated(user, null, user.authorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
            });
        }
        chain.doFilter(request, response);
    }
}
