package net.blossom.ecommerce.validator.product;

import org.springframework.context.MessageSource;
import org.springframework.stereotype.Component;

import net.blossom.ecommerce.payloads.product.request.CategoryRequest;
import net.blossom.ecommerce.validator.AbstractMessageValidator;

/**
 * Validates the data of a category, with the limits of the {@code categories} table. Whether the name is taken is
 * checked by the service, because it needs the database.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Component
public class CategoryValidator extends AbstractMessageValidator<CategoryRequest> {

    /** Maximum length of a name. */
    static final int NAME_MAX = 80;

    /**
     * Creates the validator.
     *
     * @param messageSource source of the catalog messages.
     */
    public CategoryValidator(final MessageSource messageSource) {
        super(messageSource);
    }

    /** Declares the rules. */
    @Override
    public void rules() {
        ruleFor(CategoryRequest::name)
                .must(name -> name != null && !name.isBlank() && name.trim().length() <= NAME_MAX)
                .withMessage(getMessage("category.name-required", NAME_MAX));
    }
}
