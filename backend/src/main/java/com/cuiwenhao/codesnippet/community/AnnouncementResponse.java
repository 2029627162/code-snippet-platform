package com.cuiwenhao.codesnippet.community;

import java.time.Instant;

public record AnnouncementResponse(
        Long id,
        String title,
        String content,
        String level,
        String authorDisplayName,
        boolean active,
        Instant createdAt,
        Instant updatedAt,
        Instant revokedAt) {
}
