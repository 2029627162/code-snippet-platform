package com.cuiwenhao.codesnippet.community;

import java.time.Instant;

public record CommunityFeedCommentItem(
        Long commentId,
        Long snippetId,
        Long parentCommentId,
        String snippetTitle,
        String snippetLanguage,
        String snippetAuthorDisplayName,
        String commenterDisplayName,
        String commenterRole,
        String content,
        Instant createdAt
) {
}
