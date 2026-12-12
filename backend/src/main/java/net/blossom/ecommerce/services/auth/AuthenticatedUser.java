package net.blossom.ecommerce.services.auth;

import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import net.blossom.ecommerce.models.status.Role;

/**
 * Identity carried by a valid access token. It is the security principal of every authenticated request, so
 * controllers receive it with {@code @AuthenticationPrincipal} without querying the database.
 *
 * @param id identifier of the user.
 * @param email login email of the user.
 * @param role role of the user.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
public record AuthenticatedUser(Long id, String email, Role role) {

    /**
     * Returns the Spring Security authorities granted by the role.
     *
     * @return a single authority, for example {@code ROLE_CUSTOMER}.
     */
    public List<GrantedAuthority> authorities() {
        return List.of(new SimpleGrantedAuthority(role.authority()));
    }
}
