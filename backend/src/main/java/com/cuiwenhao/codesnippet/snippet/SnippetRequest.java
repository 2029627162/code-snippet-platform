package com.cuiwenhao.codesnippet.snippet;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record SnippetRequest(
        @NotBlank @Size(max = 120) String title,
        @NotBlank @Size(max = 40) String language,
        @NotBlank @Size(max = 60) String techCategory,
        SnippetVisibility visibility,
        SnippetDifficulty difficulty,
        @NotBlank @Size(max = 600) String description,
        @Size(max = 220) String excerpt,
        @NotBlank @Size(max = 400) String usageScenario,
        String contentMarkdown,
        @NotBlank String codeContent,
        @Size(max = 255) String coverImageUrl,
        @NotEmpty List<@Size(max = 40) String> tags
) {
}
