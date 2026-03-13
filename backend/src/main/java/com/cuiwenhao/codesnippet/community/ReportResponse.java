package com.cuiwenhao.codesnippet.community;

import java.time.Instant;

public record ReportResponse(
        Long id,
        Long snippetId,
        String snippetTitle,
        String snippetLanguage,
        String snippetTechCategory,
        String snippetVisibility,
        String snippetExcerpt,
        String snippetAuthorDisplayName,
        String reporterDisplayName,
        String reporterEmail,
        String reason,
        String status,
        String reviewNote,
        String reviewerDisplayName,
        Instant createdAt,
        Instant reviewedAt) {
}
