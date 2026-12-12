package net.blossom.ecommerce.repositories.user;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import net.blossom.ecommerce.models.user.User;

/**
 * Persistence of users of every kind (customers and administrators).
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Finds a user by email, ignoring case.
     *
     * @param email login email.
     * @return the user, if registered.
     */
    Optional<User> findByEmailIgnoreCase(String email);

    /**
     * Checks whether an email is already registered, ignoring case.
     *
     * @param email login email.
     * @return {@code true} if a user already uses the email.
     */
    boolean existsByEmailIgnoreCase(String email);
}
