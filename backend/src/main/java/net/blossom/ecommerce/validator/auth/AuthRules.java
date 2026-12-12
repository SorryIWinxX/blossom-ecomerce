package net.blossom.ecommerce.validator.auth;

import java.util.regex.Pattern;

/**
 * Limits and checks shared by the authentication validators. The lengths match the {@code users} table and the
 * 72-byte input limit of BCrypt.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
final class AuthRules {

    /** Maximum length of an email. */
    static final int EMAIL_MAX = 160;

    /** Maximum length of a full name. */
    static final int FULL_NAME_MAX = 120;

    /** Minimum length of a password. */
    static final int PASSWORD_MIN = 8;

    /** Maximum length of a password: BCrypt ignores anything after 72 bytes. */
    static final int PASSWORD_MAX = 72;

    /** Pragmatic email shape: something, an at sign, a domain with a dot, and no spaces. */
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private AuthRules() {
    }

    /**
     * Checks an email.
     *
     * @param email value to check.
     * @return {@code true} if it has the shape of an email and fits the column.
     */
    static boolean isValidEmail(final String email) {
        return email != null && email.trim().length() <= EMAIL_MAX && EMAIL.matcher(email.trim()).matches();
    }

    /**
     * Checks that a text has content.
     *
     * @param value value to check.
     * @return {@code true} if it is not null and not blank.
     */
    static boolean hasText(final String value) {
        return value != null && !value.isBlank();
    }
}
