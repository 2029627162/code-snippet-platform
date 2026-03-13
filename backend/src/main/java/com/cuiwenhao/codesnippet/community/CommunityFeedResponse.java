package com.cuiwenhao.codesnippet.community;

import com.cuiwenhao.codesnippet.snippet.SnippetResponse;
import java.util.List;

public record CommunityFeedResponse(
        List<CommunityFeedCommentItem> recentComments,
        List<SnippetResponse> activeDiscussions
) {
}
