package net.blossom.ecommerce.validator;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Locale;

import org.junit.jupiter.api.Test;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.context.support.StaticMessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

/**
 * Unit tests of {@link AbstractMessageValidator} through a minimal concrete validator.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
class AbstractMessageValidatorTest {

    /** Request used by the test validator. */
    private record SampleRequest(String name) {
    }

    /** Validator that requires a name. */
    private static final class SampleValidator extends AbstractMessageValidator<SampleRequest> {

        SampleValidator(final MessageSource messageSource) {
            super(messageSource);
        }

        @Override
        public void rules() {
            ruleFor(SampleRequest::name)
                    .must(name -> name != null && !name.isBlank())
                    .withMessage(getMessage("sample.name-required", 120));
        }
    }

    private final SampleValidator validator = new SampleValidator(messageSource());

    @Test
    void validateOrThrowAcceptsValidRequest() {
        assertThatCode(() -> validator.validateOrThrow(new SampleRequest("Rose"))).doesNotThrowAnyException();
    }

    @Test
    void validateOrThrowRejectsInvalidRequestWithBadRequestAndCatalogMessage() {
        assertThatThrownBy(() -> validator.validateOrThrow(new SampleRequest(" ")))
                .isInstanceOfSatisfying(ResponseStatusException.class, exception -> {
                    assertThat(exception.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
                    assertThat(exception.getReason()).isEqualTo("Name is required (max 120).");
                });
    }

    private static StaticMessageSource messageSource() {
        final StaticMessageSource source = new StaticMessageSource();
        source.addMessage("sample.name-required", LocaleContextHolder.getLocale(), "Name is required (max {0}).");
        source.addMessage("sample.name-required", Locale.ROOT, "Name is required (max {0}).");
        return source;
    }
}
