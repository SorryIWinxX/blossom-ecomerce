package net.blossom.ecommerce.models.order;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import net.blossom.ecommerce.models.common.AuditableEntity;
import net.blossom.ecommerce.models.product.Product;

/**
 * Line of an order. It resolves the many-to-many relation between orders and products and stores the price paid,
 * so later catalog price changes do not alter past orders.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Entity
@Table(name = "order_items")
@SuperBuilder
@NoArgsConstructor
@Getter
@Setter
public class OrderItem extends AuditableEntity {

    /** Order this line belongs to. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    /** Ordered product. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    /** Ordered units. */
    @Column(nullable = false)
    private Integer quantity;

    /** Unit price at the moment of the purchase. */
    @Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    /**
     * Calculates the line subtotal.
     *
     * @return unit price multiplied by quantity.
     */
    public BigDecimal subtotal() {
        return unitPrice.multiply(BigDecimal.valueOf(quantity));
    }
}
