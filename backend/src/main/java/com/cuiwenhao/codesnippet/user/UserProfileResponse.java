package com.cuiwenhao.codesnippet.user;

import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String email,
        String displayName,
        String role,
        String organization,
        String location,
        String bio,
        Instant createdAt) {
}
