package com.cuiwenhao.codesnippet.system;

import java.util.List;

public record SystemOverviewResponse(
        String projectName,
        String phase,
        String designLanguage,
        List<ModuleSummary> modules
) {
}

