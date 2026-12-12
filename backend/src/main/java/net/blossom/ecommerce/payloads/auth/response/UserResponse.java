package net.blossom.ecommerce.payloads.auth.response;

import io.swagger.v3.oas.annotations.media.Schema;
import net.blossom.ecommerce.models.status.Role;
import net.blossom.ecommerce.models.user.User;

/**
 * Public profile of a user.
 *
 * @param id identifier of the user.
 * @param email login email.
 * @param fullName name shown in the store.
 * @param role role of the user.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
@Schema(name = "userResponse", description = "Public profile of a user.")
public record UserResponse(
        @Schema(description = "User identifier", example = "2") Long id,
        @Schema(description = "Login email", example = "customer@blossom.net") String email,
        @Schema(description = "Name shown in the store", example = "Carla Customer") String fullName,
        @Schema(description = "Role of the user", example = "CUSTOMER") Role role) {

    /**
     * Builds the profile of a user.
     *
     * @param user user entity.
     * @return the public profile, without the password hash.
     */
    public static UserResponse of(final User user) {
        return new UserResponse(user.getId(), user.getEmail(), user.getFullName(), user.getRole());
    }
}
