package net.blossom.ecommerce.validator.auth;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import net.blossom.ecommerce.payloads.auth.request.LoginRequest;
import net.blossom.ecommerce.validator.AbstractMessageValidator;

/**
 * Validates the shape of the login credentials; whether they are correct is decided by the service.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Component
public class LoginValidator extends AbstractMessageValidator<LoginRequest> {

    /**
     * Creates the validator.
     *
     * @param messageSource source of the catalog messages.
     */
    public LoginValidator(final MessageSource messageSource) {
        super(messageSource);
    }

    /** Declares the rules, in the order their errors are reported. */
    @Override
    public void rules() {
        ruleFor(LoginRequest::email)
                .must(AuthRules::isValidEmail)
                .withMessage(getMessage("auth.email-invalid", AuthRules.EMAIL_MAX));

        ruleFor(LoginRequest::password)
                .must(AuthRules::hasText)
                .withMessage(getMessage("auth.password-required"));
    }
}
