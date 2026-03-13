package com.cuiwenhao.codesnippet.snippet;

import java.time.Instant;
import java.util.List;

public record SnippetVersionResponse(
        Long id,
        int versionNumber,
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
        Instant createdAt
) {
}
