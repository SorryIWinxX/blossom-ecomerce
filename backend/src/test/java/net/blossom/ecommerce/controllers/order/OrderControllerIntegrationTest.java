package net.blossom.ecommerce.controllers.order;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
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
 * Placing orders through the security chain against the seeded PostgreSQL database. Tests that place orders roll
 * back, so the seed stock stays the same for every other test.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class OrderControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void placingAnOrderRequiresACustomer() throws Exception {
        final String body = orderJson(Map.of(productId("Snake Plant"), 1));

        mockMvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(body)
                        .header(HttpHeaders.AUTHORIZATION, bearer("admin@blossom.net", "Admin123!")))
                .andExpect(status().isForbidden());
    }

    @Test
    @Transactional
    void aCustomerPlacesAnOrderAndTheStockGoesDown() throws Exception {
        final long snakePlant = productId("Snake Plant");
        final long roses = productId("Classic Red Roses");

        mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, bearer("customer@blossom.net",
                        "Customer123!")).contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(Map.of(snakePlant, 2, roses, 1))))
                .andExpect(status().isCreated())
                .andExpect(header().string(HttpHeaders.LOCATION, containsString("/api/orders/")))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.total").value(119.70))
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.items", hasSize(2)));

        mockMvc.perform(get("/api/products/{id}", snakePlant)).andExpect(jsonPath("$.stock").value(33));
        mockMvc.perform(get("/api/products/{id}", roses)).andExpect(jsonPath("$.stock").value(39));
    }

    @Test
    @Transactional
    void stockProblemsAreConflictsAndChangeNothing() throws Exception {
        final String customer = bearer("customer@blossom.net", "Customer123!");
        final long snakePlant = productId("Snake Plant");

        mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, customer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderJson(Map.of(snakePlant, 1, productId("Ceramic Bud Vase"), 1))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Ceramic Bud Vase is out of stock."));

        mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, customer)
                        .contentType(MediaType.APPLICATION_JSON).content(orderJson(Map.of(snakePlant, 36))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Only 35 units of Snake Plant are left."));

        mockMvc.perform(get("/api/products/{id}", snakePlant)).andExpect(jsonPath("$.stock").value(35));
    }

    @Test
    void malformedOrdersAreBadRequests() throws Exception {
        final String customer = bearer("customer@blossom.net", "Customer123!");

        mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, customer)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"items\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Add at least one product to the order, and at most 50."));

        mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, customer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productId\":1,\"quantity\":1},{\"productId\":1,\"quantity\":2}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Each product can appear only once in an order."));
    }

    @Test
    @Transactional
    void customersReadTheirOrdersNewestFirst() throws Exception {
        final String customer = bearer("customer@blossom.net", "Customer123!");
        final long first = place(customer, Map.of(productId("Snake Plant"), 1));
        final long second = place(customer, Map.of(productId("Classic Red Roses"), 2));

        mockMvc.perform(get("/api/orders/me").header(HttpHeaders.AUTHORIZATION, customer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[0].id").value(second))
                .andExpect(jsonPath("$.content[0].total").value(119.80))
                .andExpect(jsonPath("$.content[0].items[0].productName").value("Classic Red Roses"))
                .andExpect(jsonPath("$.content[0].items[0].category.name").value("Bouquets"))
                .andExpect(jsonPath("$.content[0].items[0].quantity").value(2))
                .andExpect(jsonPath("$.content[1].id").value(first));

        mockMvc.perform(get("/api/orders/me").param("size", "1").param("page", "1")
                        .header(HttpHeaders.AUTHORIZATION, customer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].id").value(first));

        mockMvc.perform(get("/api/orders/{id}", second).header(HttpHeaders.AUTHORIZATION, customer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andExpect(jsonPath("$.items[0].subtotal").value(119.80));
    }

    @Test
    void theHistoryIsForCustomersAndValidatesThePaging() throws Exception {
        mockMvc.perform(get("/api/orders/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/orders/me")
                        .header(HttpHeaders.AUTHORIZATION, bearer("admin@blossom.net", "Admin123!")))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/orders/me").param("size", "21")
                        .header(HttpHeaders.AUTHORIZATION, bearer("customer@blossom.net", "Customer123!")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Page size must be between 1 and 20."));
    }

    @Test
    @Transactional
    void onlyTheOwnerOrAnAdministratorOpensAnOrder() throws Exception {
        final long order = place(bearer("customer@blossom.net", "Customer123!"), Map.of(productId("Snake Plant"), 1));
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("fullName", "Other Customer",
                                "email", "other.customer@example.com", "password", "Secret123!"))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/orders/{id}", order)).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/orders/{id}", order)
                        .header(HttpHeaders.AUTHORIZATION, bearer("other.customer@example.com", "Secret123!")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("This order belongs to another customer."));
        mockMvc.perform(get("/api/orders/{id}", order)
                        .header(HttpHeaders.AUTHORIZATION, bearer("admin@blossom.net", "Admin123!")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(order));
        mockMvc.perform(get("/api/orders/{id}", 999_999)
                        .header(HttpHeaders.AUTHORIZATION, bearer("admin@blossom.net", "Admin123!")))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("The order does not exist."));
    }

    private long place(final String bearer, final Map<Long, Integer> quantities) throws Exception {
        final String body = mockMvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, bearer)
                        .contentType(MediaType.APPLICATION_JSON).content(orderJson(quantities)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(body).get("id").asLong();
    }

    private String orderJson(final Map<Long, Integer> quantities) throws Exception {
        final List<Map<String, Object>> items = quantities.entrySet().stream()
                .map(entry -> Map.<String, Object>of("productId", entry.getKey(), "quantity", entry.getValue()))
                .toList();
        return objectMapper.writeValueAsString(Map.of("items", items));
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
