package net.blossom.ecommerce.repositories;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;

import net.blossom.ecommerce.TestcontainersConfiguration;
import net.blossom.ecommerce.models.order.Order;
import net.blossom.ecommerce.models.order.OrderItem;
import net.blossom.ecommerce.models.product.Product;
import net.blossom.ecommerce.models.status.OrderStatus;
import net.blossom.ecommerce.models.status.Role;
import net.blossom.ecommerce.models.user.Administrator;
import net.blossom.ecommerce.models.user.Customer;
import net.blossom.ecommerce.models.user.User;
import net.blossom.ecommerce.repositories.order.OrderRepository;
import net.blossom.ecommerce.repositories.product.CategoryRepository;
import net.blossom.ecommerce.repositories.product.ProductRepository;
import net.blossom.ecommerce.repositories.user.UserRepository;

/**
 * Checks the JPA mapping against the real schema and seed data of {@code database/init}.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(TestcontainersConfiguration.class)
class PersistenceMappingTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private TestEntityManager entityManager;

    @Test
    void seededUsersAreLoadedAsTheirSubclassByRoleDiscriminator() {
        final User admin = userRepository.findByEmailIgnoreCase("ADMIN@blossom.net").orElseThrow();
        final User customer = userRepository.findByEmailIgnoreCase("customer@blossom.net").orElseThrow();

        assertThat(admin).isInstanceOf(Administrator.class);
        assertThat(admin.getRole()).isEqualTo(Role.ADMIN);
        assertThat(customer).isInstanceOf(Customer.class);
        assertThat(((Customer) customer).getShippingAddress()).isNotBlank();
        assertThat(userRepository.existsByEmailIgnoreCase("Customer@Blossom.net")).isTrue();
    }

    @Test
    void newCustomerIsPersistedWithCustomerDiscriminatorAndAuditTimestamps() {
        final Customer saved = userRepository.saveAndFlush(Customer.builder()
                .email("new.customer@blossom.net")
                .passwordHash("hash")
                .fullName("New Customer")
                .build());

        final Object role = entityManager.getEntityManager()
                .createNativeQuery("select role from users where id = :id")
                .setParameter("id", saved.getId())
                .getSingleResult();

        assertThat(role).isEqualTo("CUSTOMER");
        assertThat(saved.getCreatedAt()).isNotNull();
        assertThat(saved.getUpdatedAt()).isNotNull();
    }

    @Test
    void seededProductsBelongToCategories() {
        assertThat(categoryRepository.count()).isEqualTo(5);
        assertThat(productRepository.findAll())
                .hasSize(20)
                .allSatisfy(product -> {
                    assertThat(product.getCategory().getName()).isNotBlank();
                    assertThat(product.getActive()).isTrue();
                });
    }

    @Test
    void orderIsSavedWithItemsThroughCascadeAndKeepsPriceSnapshot() {
        final Customer customer = (Customer) userRepository.findByEmailIgnoreCase("customer@blossom.net")
                .orElseThrow();
        final Product product = productRepository.findAll().getFirst();
        final OrderItem item = OrderItem.builder()
                .product(product)
                .quantity(3)
                .unitPrice(product.getPrice())
                .build();
        final Order order = Order.builder().customer(customer).total(item.subtotal()).build();
        order.addItem(item);

        final Long orderId = orderRepository.saveAndFlush(order).getId();
        entityManager.clear();
        final Order reloaded = orderRepository.findById(orderId).orElseThrow();

        assertThat(reloaded.getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(reloaded.getItems()).hasSize(1);
        assertThat(reloaded.getTotal()).isEqualByComparingTo(product.getPrice().multiply(BigDecimal.valueOf(3)));
        assertThat(reloaded.getCustomer().getId()).isEqualTo(customer.getId());
    }
}
