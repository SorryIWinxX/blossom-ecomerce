package net.blossom.ecommerce.models.user;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.DiscriminatorType;
import jakarta.persistence.Entity;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;
import net.blossom.ecommerce.models.common.AuditableEntity;
import net.blossom.ecommerce.models.status.Role;

/**
 * Registered user of the store.
 *
 * <p>
 * Second inheritance example of the domain: a single-table hierarchy whose {@code role} column decides whether a
 * row is a {@link Customer} or an {@link Administrator}. Single table keeps authentication to one indexed lookup
 * by email, and the subclasses only add a couple of nullable columns.
 * </p>
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Entity
@Table(name = "users")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "role", discriminatorType = DiscriminatorType.STRING, length = 20)
@SuperBuilder
@NoArgsConstructor
@Getter
@Setter
public abstract class User extends AuditableEntity {

    /** Unique login email, stored in lower case. */
    @Column(nullable = false, unique = true, length = 160)
    private String email;

    /** BCrypt hash of the password. */
    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    /** Name shown in the UI. */
    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    /**
     * Returns the role of this kind of user.
     *
     * @return the role, which matches the discriminator value.
     */
    public abstract Role getRole();
}
