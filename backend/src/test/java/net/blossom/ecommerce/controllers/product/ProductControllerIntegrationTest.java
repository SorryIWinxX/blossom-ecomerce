package net.blossom.ecommerce.controllers.product;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.lessThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import com.fasterxml.jackson.databind.ObjectMapper;

import net.blossom.ecommerce.TestcontainersConfiguration;

/**
 * End-to-end checks of the catalog endpoints through the security chain and a real PostgreSQL database seeded by
 * {@code database/init} (20 active products in 5 categories).
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ProductControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void categoriesArePublicAndSortedByName() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)))
                .andExpect(jsonPath("$[0].name").value("Bouquets"))
                .andExpect(jsonPath("$[4].name").value("Succulents"));
    }

    @Test
    void searchWithoutFiltersPagesTheWholeCatalogByName() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(20))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.size").value(12))
                .andExpect(jsonPath("$.content", hasSize(12)))
                .andExpect(jsonPath("$.content[0].name").value("Aloe Vera"))
                .andExpect(jsonPath("$.content[0].category.name").value("Succulents"));

        mockMvc.perform(get("/api/products").param("page", "1"))
                .andExpect(jsonPath("$.content", hasSize(8)));
    }

    @Test
    void searchByNameIgnoresCase() throws Exception {
        mockMvc.perform(get("/api/products").param("name", "  LAVENDER "))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[*].name", everyItem(containsString("Lavender"))));
    }

    @Test
    void searchTreatsLikeWildcardsAsText() throws Exception {
        mockMvc.perform(get("/api/products").param("name", "%"))
                .andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void searchByCategoryAndPriceRangeCombinesTheFilters() throws Exception {
        final long succulents = categoryId("Succulents");

        mockMvc.perform(get("/api/products").param("category-id", String.valueOf(succulents)))
                .andExpect(jsonPath("$.totalElements").value(4))
                .andExpect(jsonPath("$.content[*].category.name", everyItem(containsString("Succulents"))));

        mockMvc.perform(get("/api/products")
                        .param("category-id", String.valueOf(succulents))
                        .param("min-price", "19.50")
                        .param("max-price", "21")
                        .param("sort", "price,desc"))
                .andExpect(jsonPath("$.content[*].name").value(org.hamcrest.Matchers.contains("Desert Cactus Set",
                        "Jade Plant")));
    }

    @Test
    void searchByPriceRangeKeepsPricesInside() throws Exception {
        mockMvc.perform(get("/api/products").param("min-price", "20").param("max-price", "30").param("size", "48"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].price", everyItem(greaterThanOrEqualTo(20.0))))
                .andExpect(jsonPath("$.content[*].price", everyItem(lessThanOrEqualTo(30.0))))
                .andExpect(jsonPath("$.totalElements").value(6));
    }

    @Test
    void invalidSearchesAreBadRequests() throws Exception {
        mockMvc.perform(get("/api/products").param("min-price", "50").param("max-price", "10"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("The minimum price cannot be greater than the maximum price."));

        mockMvc.perform(get("/api/products").param("sort", "stock,asc"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/products").param("min-price", "cheap"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void productDetailIsPublicAndUnknownIdsAreNotFound() throws Exception {
        final long id = productId("Snake Plant");

        mockMvc.perform(get("/api/products/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Snake Plant"))
                .andExpect(jsonPath("$.price").value(29.90))
                .andExpect(jsonPath("$.stock").value(35))
                .andExpect(jsonPath("$.category.name").value("Indoor Plants"));

        mockMvc.perform(get("/api/products/{id}", 999_999))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("The product does not exist."));
    }

    @Test
    void managingProductsRequiresAnAdministrator() throws Exception {
        final String body = productJson("Orchid", "39.90", categoryId("Gifts"));

        mockMvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/products").contentType(MediaType.APPLICATION_JSON).content(body)
                        .header(HttpHeaders.AUTHORIZATION, bearer("customer@blossom.net", "Customer123!")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("You do not have permission to access this resource."));

        mockMvc.perform(delete("/api/products/{id}", productId("Aloe Vera"))
                        .header(HttpHeaders.AUTHORIZATION, bearer("customer@blossom.net", "Customer123!")))
                .andExpect(status().isForbidden());
    }

    @Test
    @Transactional
    void administratorCreatesUpdatesAndDeletesAProduct() throws Exception {
        final String admin = bearer("admin@blossom.net", "Admin123!");
        final long gifts = categoryId("Gifts");

        final String created = mockMvc.perform(post("/api/products").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(productJson("Orchid", "39.90", gifts)))
                .andExpect(status().isCreated())
                .andExpect(header().string(HttpHeaders.LOCATION, containsString("/api/products/")))
                .andExpect(jsonPath("$.name").value("Orchid"))
                .andExpect(jsonPath("$.category.name").value("Gifts"))
                .andReturn().getResponse().getContentAsString();
        final long id = objectMapper.readTree(created).get("id").asLong();

        mockMvc.perform(put("/api/products/{id}", id).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(productJson("White Orchid", "42.00", gifts)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("White Orchid"))
                .andExpect(jsonPath("$.price").value(42.00));

        mockMvc.perform(delete("/api/products/{id}", id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/products/{id}", id)).andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/products/{id}", id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void administratorGetsValidationErrors() throws Exception {
        final String admin = bearer("admin@blossom.net", "Admin123!");

        mockMvc.perform(post("/api/products").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(productJson("Orchid", "0", categoryId("Gifts"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Price must be greater than 0")));

        mockMvc.perform(post("/api/products").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(productJson("Orchid", "10", 999_999L)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("The selected category does not exist."));

        mockMvc.perform(put("/api/products/{id}", 999_999).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(productJson("Orchid", "10", categoryId("Gifts"))))
                .andExpect(status().isNotFound());
    }

    @Test
    void managingCategoriesRequiresAnAdministrator() throws Exception {
        final String body = objectMapper.writeValueAsString(Map.of("name", "Orchids"));

        mockMvc.perform(post("/api/categories").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/categories").contentType(MediaType.APPLICATION_JSON).content(body)
                        .header(HttpHeaders.AUTHORIZATION, bearer("customer@blossom.net", "Customer123!")))
                .andExpect(status().isForbidden());
    }

    @Test
    @Transactional
    void administratorCreatesRenamesAndDeletesACategory() throws Exception {
        final String admin = bearer("admin@blossom.net", "Admin123!");

        final String created = mockMvc.perform(post("/api/categories").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(categoryJson(" Orchids ")))
                .andExpect(status().isCreated())
                .andExpect(header().string(HttpHeaders.LOCATION, containsString("/api/categories/")))
                .andExpect(jsonPath("$.name").value("Orchids"))
                .andReturn().getResponse().getContentAsString();
        final long id = objectMapper.readTree(created).get("id").asLong();

        mockMvc.perform(get("/api/categories")).andExpect(jsonPath("$", hasSize(6)));

        mockMvc.perform(put("/api/categories/{id}", id).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(categoryJson("Rare Orchids")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Rare Orchids"));

        mockMvc.perform(delete("/api/categories/{id}", id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/categories/{id}", id).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void categoryConflictsAndValidationErrors() throws Exception {
        final String admin = bearer("admin@blossom.net", "Admin123!");

        mockMvc.perform(post("/api/categories").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(categoryJson("bouquets")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("A category with this name already exists."));

        mockMvc.perform(put("/api/categories/{id}", categoryId("Gifts")).header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(categoryJson("Succulents")))
                .andExpect(status().isConflict());

        mockMvc.perform(post("/api/categories").header(HttpHeaders.AUTHORIZATION, admin)
                        .contentType(MediaType.APPLICATION_JSON).content(categoryJson(" ")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/categories/{id}", categoryId("Gifts")).header(HttpHeaders.AUTHORIZATION, admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("This category has products, so it cannot be deleted."));
    }

    private String categoryJson(final String name) throws Exception {
        return objectMapper.writeValueAsString(Map.of("name", name));
    }

    private String productJson(final String name, final String price, final long categoryId) throws Exception {
        return objectMapper.writeValueAsString(Map.of("name", name, "description", "Lovely.", "price", price,
                "stock", 5, "categoryId", categoryId));
    }

    private long categoryId(final String name) throws Exception {
        final String body = mockMvc.perform(get("/api/categories")).andReturn().getResponse().getContentAsString();
        for (final var category : objectMapper.readTree(body)) {
            if (name.equals(category.get("name").asText())) {
                return category.get("id").asLong();
            }
        }
        throw new IllegalStateException("Category not seeded: " + name);
    }

    private long productId(final String name) throws Exception {
        final String body = mockMvc.perform(get("/api/products").param("name", name))
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("content").get(0).get("id").asLong();
    }

    private String bearer(final String email, final String password) throws Exception {
        final String body = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + objectMapper.readTree(body).get("token").asText();
    }
}
