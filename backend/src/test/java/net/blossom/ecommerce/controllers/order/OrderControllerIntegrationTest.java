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
