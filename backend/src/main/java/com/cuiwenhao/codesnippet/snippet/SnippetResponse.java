package com.cuiwenhao.codesnippet.snippet;

import java.time.Instant;
import java.util.List;

public record SnippetResponse(
        Long id,
        String title,
        String language,
        String techCategory,
        String visibility,
        String difficulty,
        String description,
        String excerpt,
        String usageScenario,
        String contentMarkdown,
        String codeContent,
        String coverImageUrl,
        List<String> tags,
        String authorDisplayName,
        int starCount,
        int viewCount,
        int favoriteCount,
        boolean starred,
        boolean favorited,
        Instant createdAt,
        Instant updatedAt
) {
}
