package com.cuiwenhao.codesnippet.explore;

import com.cuiwenhao.codesnippet.snippet.SnippetResponse;
import java.util.List;

public record ExploreSnippetPageResponse(
        List<SnippetResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean first,
        boolean last) {
}
