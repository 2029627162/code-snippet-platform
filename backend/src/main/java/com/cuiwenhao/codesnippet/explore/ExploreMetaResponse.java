package com.cuiwenhao.codesnippet.explore;

import java.util.List;

public record ExploreMetaResponse(
        List<FacetItem> categories,
        List<FacetItem> languages,
        List<FacetItem> popularTags,
        List<FacetItem> hotKeywords) {
}
