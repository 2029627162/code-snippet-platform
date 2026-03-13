package com.cuiwenhao.codesnippet.snippet;

import com.cuiwenhao.codesnippet.explore.SnippetFavoriteRepository;
import com.cuiwenhao.codesnippet.explore.SnippetStarRepository;
import org.springframework.stereotype.Component;

@Component
public class SnippetResponseFactory {

    private final SnippetFavoriteRepository snippetFavoriteRepository;
    private final SnippetStarRepository snippetStarRepository;

    public SnippetResponseFactory(
            SnippetFavoriteRepository snippetFavoriteRepository,
            SnippetStarRepository snippetStarRepository) {
        this.snippetFavoriteRepository = snippetFavoriteRepository;
        this.snippetStarRepository = snippetStarRepository;
    }

    public SnippetResponse toResponse(Snippet snippet, Long currentUserId) {
        return new SnippetResponse(
                snippet.getId(),
                snippet.getTitle(),
                snippet.getLanguage(),
                snippet.getTechCategory(),
                snippet.getVisibility().name(),
                snippet.getDifficulty().name(),
                snippet.getDescription(),
                fallbackExcerpt(snippet),
                snippet.getUsageScenario(),
                fallbackContentMarkdown(snippet),
                snippet.getCodeContent(),
                snippet.getCoverImageUrl(),
                snippet.getTags(),
                snippet.getAuthor().getDisplayName(),
                snippet.getStarCount(),
                snippet.getViewCount(),
                snippetFavoriteRepository.countBySnippetId(snippet.getId()),
                currentUserId != null && snippetStarRepository.existsByUserIdAndSnippetId(currentUserId, snippet.getId()),
                currentUserId != null && snippetFavoriteRepository.existsByUserIdAndSnippetId(currentUserId, snippet.getId()),
                snippet.getCreatedAt(),
                snippet.getUpdatedAt());
    }

    private String fallbackExcerpt(Snippet snippet) {
        if (snippet.getExcerpt() != null && !snippet.getExcerpt().isBlank()) {
            return snippet.getExcerpt();
        }
        return snippet.getDescription();
    }

    private String fallbackContentMarkdown(Snippet snippet) {
        if (snippet.getContentMarkdown() != null && !snippet.getContentMarkdown().isBlank()) {
            return snippet.getContentMarkdown();
        }
        return String.format(
                "## 片段说明%n%s%n%n## 适用场景%n%s%n%n## 使用提示%n结合下方代码片段按需调整后接入你的业务。",
                snippet.getDescription(),
                snippet.getUsageScenario());
    }
}
