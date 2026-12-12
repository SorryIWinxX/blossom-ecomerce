package net.blossom.ecommerce.validator.auth;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import net.blossom.ecommerce.payloads.auth.request.RegisterRequest;
import net.blossom.ecommerce.validator.AbstractMessageValidator;

/**
 * Validates the registration of a customer. Whether the email is already taken is checked by the service, because
 * it needs the database.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Component
public class RegisterValidator extends AbstractMessageValidator<RegisterRequest> {

    /**
     * Creates the validator.
     *
     * @param messageSource source of the catalog messages.
     */
    public RegisterValidator(final MessageSource messageSource) {
        super(messageSource);
    }

    /** Declares the rules, in the order their errors are reported. */
    @Override
    public void rules() {
        ruleFor(RegisterRequest::fullName)
                .must(name -> AuthRules.hasText(name) && name.trim().length() <= AuthRules.FULL_NAME_MAX)
                .withMessage(getMessage("auth.full-name-required", AuthRules.FULL_NAME_MAX));

        ruleFor(RegisterRequest::email)
                .must(AuthRules::isValidEmail)
                .withMessage(getMessage("auth.email-invalid", AuthRules.EMAIL_MAX));

        ruleFor(RegisterRequest::password)
                .must(password -> password != null
                        && password.length() >= AuthRules.PASSWORD_MIN
                        && password.length() <= AuthRules.PASSWORD_MAX)
                .withMessage(getMessage("auth.password-length", AuthRules.PASSWORD_MIN, AuthRules.PASSWORD_MAX));
    }
}
