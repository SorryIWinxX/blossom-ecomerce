package net.blossom.ecommerce.models.product;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import net.blossom.ecommerce.models.common.AuditableEntity;

/**
 * Item of the catalog.
 *
 * <p>
 * Products are never physically deleted: {@code active = false} hides them from the catalog while past orders
 * keep their reference.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Entity
@Table(name = "products")
@SuperBuilder
@NoArgsConstructor
@Getter
@Setter
public class Product extends AuditableEntity {

    /** Display name. */
    @Column(nullable = false, length = 120)
    private String name;

    /** Optional long description. */
    @Column(length = 1000)
    private String description;

    /** Current unit price. */
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    /** Units available to sell. */
    @Column(nullable = false)
    private Integer stock;

    /** Optional picture URL. */
    @Column(name = "image_url", length = 500)
    private String imageUrl;

    /** Whether the product is visible in the catalog. */
    @Builder.Default
    @Column(nullable = false)
    private Boolean active = Boolean.TRUE;

    /** Category the product belongs to. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;
}
