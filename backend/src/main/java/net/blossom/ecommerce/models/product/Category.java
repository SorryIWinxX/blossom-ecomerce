package net.blossom.ecommerce.models.product;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import net.blossom.ecommerce.models.common.AuditableEntity;

/**
 * Group of products used to filter the catalog.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Entity
@Table(name = "categories")
@SuperBuilder
@NoArgsConstructor
@Getter
@Setter
public class Category extends AuditableEntity {

    /** Unique category name. */
    @Column(nullable = false, unique = true, length = 80)
    private String name;
}
