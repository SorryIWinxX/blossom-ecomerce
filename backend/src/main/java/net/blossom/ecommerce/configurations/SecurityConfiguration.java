package net.blossom.ecommerce.configurations;

import org.springframework.context.MessageSource;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

import com.fasterxml.jackson.databind.ObjectMapper;

import net.blossom.ecommerce.services.auth.JwtService;
import net.blossom.ecommerce.utils.Constants;

/**
 * HTTP security of the API: stateless, CSRF-free (no cookies are used) and CORS-enabled for the frontend.
 *
 * <p>
 * Requests authenticate with a Bearer JWT read by {@link JwtAuthenticationFilter}. Public routes are listed in
 * {@link #PUBLIC_PATHS}, {@link #PUBLIC_GET_PATHS} and {@link #PUBLIC_POST_PATHS}; everything else needs a token,
 * and role checks are declared
 * on the controllers with {@code @PreAuthorize}. Rejections are answered by {@link SecurityErrorHandler}.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfiguration {

    /** Routes reachable without authentication. */
    static final String[] PUBLIC_PATHS = {
        "/",
        "/index.html",
        "/api/health",
        "/api-docs/**",
        "/swagger-ui/**",
        "/swagger-ui.html",
        "/error"
    };

    /** Read-only routes reachable without authentication: the public catalog. */
    static final String[] PUBLIC_GET_PATHS = {
        Constants.PRODUCTS_PATH,
        Constants.PRODUCTS_PATH + "/**",
        Constants.CATEGORIES_PATH
    };

    /** Write routes reachable without authentication: the ones that issue tokens. */
    static final String[] PUBLIC_POST_PATHS = {
        Constants.AUTH_REGISTER_PATH,
        Constants.AUTH_LOGIN_PATH
    };

    /** HTTP methods the frontend may use. */
    private static final List<String> ALLOWED_METHODS = List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS");

    /**
     * Builds the security filter chain.
     *
     * @param http security builder.
     * @param jwtService verifies the access tokens.
     * @param objectMapper serialises the 401 and 403 bodies.
     * @param messageSource source of the 401 and 403 messages.
     * @return the configured filter chain.
     * @throws Exception if the chain cannot be built.
     */
    @Bean
    SecurityFilterChain securityFilterChain(final HttpSecurity http, final JwtService jwtService,
            final ObjectMapper objectMapper, final MessageSource messageSource) throws Exception {
        final SecurityErrorHandler errorHandler = new SecurityErrorHandler(objectMapper, messageSource);
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_PATHS).permitAll()
                        .requestMatchers(HttpMethod.GET, PUBLIC_GET_PATHS).permitAll()
                        .requestMatchers(HttpMethod.POST, PUBLIC_POST_PATHS).permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(errorHandler)
                        .accessDeniedHandler(errorHandler))
                .addFilterBefore(new JwtAuthenticationFilter(jwtService), UsernamePasswordAuthenticationFilter.class)
                .build();
    }

    /**
     * Hashes passwords with BCrypt, the same algorithm used by the seed data.
     *
     * @return the password encoder.
     */
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * Allows the configured frontend origins to call the API.
     *
     * @param properties application properties with the allowed origins.
     * @return CORS configuration applied to every API route.
     */
    @Bean
    CorsConfigurationSource corsConfigurationSource(final ApplicationProperties properties) {
        final CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(properties.cors().allowedOrigins());
        configuration.setAllowedMethods(ALLOWED_METHODS);
        configuration.setAllowedHeaders(List.of("*"));

        final UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", configuration);
        return source;
    }
}
