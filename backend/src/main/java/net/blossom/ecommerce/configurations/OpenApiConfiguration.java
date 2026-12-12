package net.blossom.ecommerce.configurations;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

/**
 * OpenAPI (Swagger) documentation of the API, with a Bearer JWT security scheme so protected endpoints can be
 * tried from Swagger UI.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Configuration
public class OpenApiConfiguration {

    /** Name of the security scheme referenced by protected operations. */
    public static final String BEARER_SCHEME = "bearerAuth";

    /**
     * Describes the API and its security scheme.
     *
     * @param properties application properties with the name and version.
     * @return the OpenAPI definition.
     */
    @Bean
    OpenAPI blossomOpenApi(final ApplicationProperties properties) {
        return new OpenAPI()
                .info(new Info()
                        .title(properties.name())
                        .version(properties.version())
                        .description("Products, users and orders of the Blossom e-commerce."))
                .components(new Components().addSecuritySchemes(BEARER_SCHEME, new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER_SCHEME));
    }
}
