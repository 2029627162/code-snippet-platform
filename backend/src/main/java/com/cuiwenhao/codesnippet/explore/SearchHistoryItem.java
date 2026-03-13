package com.cuiwenhao.codesnippet.explore;

import java.time.Instant;

public record SearchHistoryItem(String keyword, Instant searchedAt) {
}
