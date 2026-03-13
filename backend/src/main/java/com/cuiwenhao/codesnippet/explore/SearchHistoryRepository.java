package com.cuiwenhao.codesnippet.explore;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SearchHistoryRepository extends JpaRepository<SearchHistory, Long> {

    List<SearchHistory> findTop8ByUserIdOrderBySearchedAtDesc(Long userId);

    Optional<SearchHistory> findByUserIdAndKeyword(Long userId, String keyword);
}
