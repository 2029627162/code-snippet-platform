package com.cuiwenhao.codesnippet.dashboard;

import java.util.List;

public record DashboardSummaryResponse(
        int totalSnippets,
        long publicSnippets,
        long draftSnippets,
        List<ActivityItem> recentActivities
) {
}
