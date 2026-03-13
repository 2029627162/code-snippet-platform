package com.cuiwenhao.codesnippet.community;

import com.cuiwenhao.codesnippet.snippet.SnippetResponse;
import java.util.List;

public record CommunityLeaderboardResponse(List<SnippetResponse> topSnippets, List<AuthorLeaderboardItem> topAuthors) {
}
