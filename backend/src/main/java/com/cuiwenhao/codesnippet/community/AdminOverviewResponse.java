package com.cuiwenhao.codesnippet.community;

public record AdminOverviewResponse(
        long totalUsers,
        long totalPublicSnippets,
        long totalReports,
        long pendingReports,
        long resolvedReports,
        long rejectedReports,
        long totalComments,
        long totalFavorites,
        long totalStars,
        long activeAnnouncements) {
}
