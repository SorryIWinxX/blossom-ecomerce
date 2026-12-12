package net.blossom.ecommerce.services.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

import org.junit.jupiter.api.Test;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import net.blossom.ecommerce.configurations.ApplicationProperties;
import net.blossom.ecommerce.models.status.Role;
import net.blossom.ecommerce.models.user.Administrator;
import net.blossom.ecommerce.models.user.Customer;

/**
 * Unit tests of {@link JwtService}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class JwtServiceTest {

    private static final String SECRET = "unit-test-secret-with-at-least-32-bytes!";

    private final JwtService jwtService = new JwtService(properties(SECRET, 60));

    @Test
    void issuedTokenIsVerifiedBackToTheSameIdentity() {
        final Customer customer = Customer.builder().id(7L).email("ana@blossom.net").build();

        final JwtService.IssuedToken issued = jwtService.issue(customer);

        assertThat(issued.expiresAt()).isCloseTo(Instant.now().plus(60, ChronoUnit.MINUTES), within(5, ChronoUnit.SECONDS));
        assertThat(jwtService.verify(issued.token()))
                .contains(new AuthenticatedUser(7L, "ana@blossom.net", Role.CUSTOMER));
    }

    @Test
    void administratorTokenCarriesTheAdminRole() {
        final Administrator admin = Administrator.builder().id(1L).email("admin@blossom.net").build();

        assertThat(jwtService.verify(jwtService.issue(admin).token()))
                .hasValueSatisfying(user -> assertThat(user.authorities())
                        .extracting(Object::toString)
                        .containsExactly("ROLE_ADMIN"));
    }

    @Test
    void tamperedTokenIsRejected() {
        final String token = jwtService.issue(Customer.builder().id(7L).email("ana@blossom.net").build()).token();
        final String tampered = token.substring(0, token.length() - 2) + (token.endsWith("A") ? "BB" : "AA");

        assertThat(jwtService.verify(tampered)).isEmpty();
        assertThat(jwtService.verify("not-a-jwt")).isEmpty();
    }

    @Test
    void tokenSignedWithAnotherKeyIsRejected() {
        final JwtService other = new JwtService(properties("another-secret-that-is-also-32-bytes-long", 60));
        final String token = other.issue(Customer.builder().id(7L).email("ana@blossom.net").build()).token();

        assertThat(jwtService.verify(token)).isEmpty();
    }

    @Test
    void expiredTokenIsRejected() {
        final String token = Jwts.builder()
                .subject("7")
                .claim(JwtService.EMAIL_CLAIM, "ana@blossom.net")
                .claim(JwtService.ROLE_CLAIM, "CUSTOMER")
                .expiration(Date.from(Instant.now().minus(1, ChronoUnit.MINUTES)))
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();

        assertThat(jwtService.verify(token)).isEmpty();
    }

    @Test
    void signedTokenWithoutRoleIsRejected() {
        final String token = Jwts.builder()
                .subject("7")
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)))
                .compact();

        assertThat(jwtService.verify(token)).isEmpty();
    }

    @Test
    void shortOrMissingSecretFailsFast() {
        assertThatThrownBy(() -> new JwtService(properties("too-short", 60)))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 bytes");
        assertThatThrownBy(() -> new JwtService(properties(null, 60)))
                .isInstanceOf(IllegalStateException.class);
    }

    private static ApplicationProperties properties(final String secret, final long minutes) {
        return new ApplicationProperties("Blossom", "1.0.0", null,
                new ApplicationProperties.Security(new ApplicationProperties.Jwt(secret, minutes)));
    }
}
