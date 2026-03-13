package com.cuiwenhao.codesnippet.community;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ReviewReportRequest(@NotNull ReportStatus status, @Size(max = 400) String reviewNote) {
}
