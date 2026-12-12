package net.blossom.ecommerce.models.order;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import net.blossom.ecommerce.models.common.AuditableEntity;
import net.blossom.ecommerce.models.status.OrderStatus;
import net.blossom.ecommerce.models.user.Customer;

/**
 * Purchase placed by a customer. It holds many products through its {@link OrderItem}s.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Entity
@Table(name = "orders")
@SuperBuilder
@NoArgsConstructor
@Getter
@Setter
public class Order extends AuditableEntity {

    /** Customer that placed the order. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    /** Current lifecycle status. */
    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status = OrderStatus.PENDING;

    /** Sum of every item subtotal. */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    /** Ordered products with their quantities and prices. */
    @Builder.Default
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    /**
     * Adds an item and links it back to this order, keeping both sides of the relation in sync.
     *
     * @param item item to add.
     */
    public void addItem(final OrderItem item) {
        item.setOrder(this);
        items.add(item);
    }
}
