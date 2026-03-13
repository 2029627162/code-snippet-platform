package com.cuiwenhao.codesnippet.community;

import java.time.Instant;

public record CommentResponse(
        Long id,
        Long snippetId,
        Long parentCommentId,
        String authorDisplayName,
        String authorRole,
        String content,
        Instant createdAt,
        boolean ownedByCurrentUser) {
}
