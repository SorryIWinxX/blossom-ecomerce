package net.blossom.ecommerce.services.auth;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import net.blossom.ecommerce.configurations.ApplicationProperties;
import net.blossom.ecommerce.models.status.Role;
import net.blossom.ecommerce.models.user.User;

/**
 * Issues and verifies the access tokens of the API: HMAC-SHA256 signed JWTs whose subject is the user id and
 * whose claims carry the email and role, so requests are authenticated without a database lookup.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Slf4j
@Service
public class JwtService {

    /** Smallest key length accepted by HMAC-SHA256, in bytes. */
    static final int MIN_SECRET_BYTES = 32;

    /** Claim with the login email. */
    static final String EMAIL_CLAIM = "email";

    /** Claim with the role name. */
    static final String ROLE_CLAIM = "role";

    /** Signing and verification key. */
    private final SecretKey key;

    /** Lifetime of a token. */
    private final Duration expiration;

    /**
     * Creates the service from the configured secret and lifetime.
     *
     * @param properties application properties with the JWT settings.
     * @throws IllegalStateException if the secret is shorter than {@value #MIN_SECRET_BYTES} bytes.
     */
    public JwtService(final ApplicationProperties properties) {
        final ApplicationProperties.Jwt jwt = properties.security().jwt();
        final byte[] secret = jwt.secret() == null ? new byte[0] : jwt.secret().getBytes(StandardCharsets.UTF_8);
        if (secret.length < MIN_SECRET_BYTES) {
            // Fail at startup rather than issuing tokens that are easy to forge.
            throw new IllegalStateException(
                    "application.security.jwt.secret must have at least " + MIN_SECRET_BYTES + " bytes");
        }
        this.key = Keys.hmacShaKeyFor(secret);
        this.expiration = Duration.ofMinutes(jwt.expirationMinutes());
    }

    /**
     * Issues a token for a user.
     *
     * @param user authenticated user.
     * @return the signed token and its expiry.
     */
    public IssuedToken issue(final User user) {
        final Instant issuedAt = Instant.now();
        final Instant expiresAt = issuedAt.plus(expiration);
        final String token = Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim(EMAIL_CLAIM, user.getEmail())
                .claim(ROLE_CLAIM, user.getRole().name())
                .issuedAt(Date.from(issuedAt))
                .expiration(Date.from(expiresAt))
                .signWith(key)
                .compact();
        return new IssuedToken(token, expiresAt);
    }

    /**
     * Verifies a token and extracts its identity.
     *
     * @param token compact JWT sent by the client.
     * @return the identity, or empty if the token is malformed, tampered with or expired.
     */
    public Optional<AuthenticatedUser> verify(final String token) {
        try {
            final Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            return Optional.of(new AuthenticatedUser(
                    Long.valueOf(claims.getSubject()),
                    claims.get(EMAIL_CLAIM, String.class),
                    Role.valueOf(claims.get(ROLE_CLAIM, String.class))));
        } catch (JwtException | IllegalArgumentException | NullPointerException exception) {
            // Besides JWT errors, a signed token with a missing or unknown subject or role is rejected too.
            log.debug("Rejected access token: {}", exception.getMessage());
            return Optional.empty();
        }
    }

    /**
     * Token issued at login or registration.
     *
     * @param token compact signed JWT.
     * @param expiresAt moment the token stops being accepted.
     *
     * @author Daniel La Rotta
     * @version 2026-12-12
     * @since 1.0.0
     */
    public record IssuedToken(String token, Instant expiresAt) {
    }
}
