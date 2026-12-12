package net.blossom.ecommerce.validator.auth;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.web.server.ResponseStatusException;

import net.blossom.ecommerce.payloads.auth.request.LoginRequest;
import net.blossom.ecommerce.payloads.auth.request.RegisterRequest;

/**
 * Unit tests of {@link RegisterValidator} and {@link LoginValidator} with the real message catalog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class AuthValidatorsTest {

    private static final ResourceBundleMessageSource MESSAGES = new ResourceBundleMessageSource();

    static {
        MESSAGES.setBasename("messages");
        MESSAGES.setFallbackToSystemLocale(false);
    }

    private final RegisterValidator registerValidator = new RegisterValidator(MESSAGES);
    private final LoginValidator loginValidator = new LoginValidator(MESSAGES);

    @Test
    void validRegistrationPasses() {
        assertThatCode(() -> registerValidator.validateOrThrow(
                new RegisterRequest("Ana Gómez", " Ana@Example.com ", "Secret123!")))
                .doesNotThrowAnyException();
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   "})
    void registrationWithoutNameIsRejected(final String fullName) {
        assertRejected(() -> registerValidator.validateOrThrow(
                new RegisterRequest(fullName, "ana@example.com", "Secret123!")),
                "Full name is required and can have at most 120 characters.");
    }

    @Test
    void registrationWithTooLongNameIsRejected() {
        assertRejected(() -> registerValidator.validateOrThrow(
                new RegisterRequest("a".repeat(121), "ana@example.com", "Secret123!")),
                "Full name is required and can have at most 120 characters.");
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"ana", "ana@example", "ana @example.com", "@example.com"})
    void registrationWithInvalidEmailIsRejected(final String email) {
        assertRejected(() -> registerValidator.validateOrThrow(new RegisterRequest("Ana", email, "Secret123!")),
                "Enter a valid email address of at most 160 characters.");
    }

    @Test
    void registrationWithTooLongEmailIsRejected() {
        final String email = "a".repeat(150) + "@example.com";
        assertRejected(() -> registerValidator.validateOrThrow(new RegisterRequest("Ana", email, "Secret123!")),
                "Enter a valid email address of at most 160 characters.");
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"short7!"})
    void registrationWithShortPasswordIsRejected(final String password) {
        assertRejected(() -> registerValidator.validateOrThrow(
                new RegisterRequest("Ana", "ana@example.com", password)),
                "Password must have between 8 and 72 characters.");
    }

    @Test
    void registrationWithTooLongPasswordIsRejected() {
        assertRejected(() -> registerValidator.validateOrThrow(
                new RegisterRequest("Ana", "ana@example.com", "a".repeat(73))),
                "Password must have between 8 and 72 characters.");
    }

    @Test
    void validLoginPasses() {
        assertThatCode(() -> loginValidator.validateOrThrow(new LoginRequest("ana@example.com", "x")))
                .doesNotThrowAnyException();
    }

    @Test
    void loginWithInvalidEmailOrBlankPasswordIsRejected() {
        assertRejected(() -> loginValidator.validateOrThrow(new LoginRequest("nope", "Secret123!")),
                "Enter a valid email address of at most 160 characters.");
        assertRejected(() -> loginValidator.validateOrThrow(new LoginRequest("ana@example.com", " ")),
                "Password is required.");
    }

    private static void assertRejected(final org.assertj.core.api.ThrowableAssert.ThrowingCallable call,
            final String message) {
        assertThatThrownBy(call)
                .isInstanceOf(ResponseStatusException.class)
                .hasFieldOrPropertyWithValue("reason", message);
    }
}
