package com.cuiwenhao.codesnippet.dashboard;

import com.cuiwenhao.codesnippet.snippet.Snippet;
import com.cuiwenhao.codesnippet.snippet.SnippetRepository;
import com.cuiwenhao.codesnippet.snippet.SnippetVisibility;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final SnippetRepository snippetRepository;

    public DashboardService(SnippetRepository snippetRepository) {
        this.snippetRepository = snippetRepository;
    }

    public DashboardSummaryResponse getSummary(Long userId) {
        List<Snippet> snippets = snippetRepository.findAllByAuthorIdOrderByUpdatedAtDesc(userId);
        long publicCount = snippets.stream().filter(snippet -> snippet.getVisibility() == SnippetVisibility.PUBLIC).count();
        long draftCount = snippets.stream().filter(snippet -> snippet.getVisibility() == SnippetVisibility.DRAFT).count();

        List<ActivityItem> recent = snippets.stream()
                .limit(5)
                .map(snippet -> new ActivityItem(
                        snippet.getTitle(),
                        snippet.getLanguage(),
                        snippet.getVisibility().name(),
                        snippet.getUpdatedAt().toString()))
                .toList();

        return new DashboardSummaryResponse(snippets.size(), publicCount, draftCount, recent);
    }
}
