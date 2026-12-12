package net.blossom.ecommerce.validator;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import br.com.fluentvalidator.AbstractValidator;
import br.com.fluentvalidator.context.ValidationResult;

/**
 * Base of every request validator: resolves rule messages from {@code messages.properties} and turns the first
 * validation error into a 400 response.
 *
 * @param <T> type of the validated request.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public abstract class AbstractMessageValidator<T> extends AbstractValidator<T> {

    /** Source of the catalog messages. */
    private final MessageSource messageSource;

    /**
     * Creates the validator.
     *
     * @param messageSource source of the catalog messages.
     */
    protected AbstractMessageValidator(final MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    /**
     * Runs the rules and throws a 400 error with the first failure.
     *
     * @param request request to validate.
     * @throws ResponseStatusException with status 400 if any rule fails.
     */
    public void validateOrThrow(final T request) {
        final ValidationResult result = validate(request);
        if (!result.isValid()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    result.getErrors().iterator().next().getMessage());
        }
    }

    /**
     * Resolves a catalog message for the current locale.
     *
     * @param code message key.
     * @param args message arguments, if any.
     * @return the resolved message.
     */
    protected String getMessage(final String code, final Object... args) {
        return messageSource.getMessage(code, args, LocaleContextHolder.getLocale());
    }
}
