package com.cuiwenhao.codesnippet.explore;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnippetFavoriteRepository extends JpaRepository<SnippetFavorite, Long> {

    int countBySnippetId(Long snippetId);

    boolean existsByUserIdAndSnippetId(Long userId, Long snippetId);

    Optional<SnippetFavorite> findByUserIdAndSnippetId(Long userId, Long snippetId);

    List<SnippetFavorite> findAllByUserIdOrderByCreatedAtDesc(Long userId);

    void deleteAllBySnippetId(Long snippetId);

    long countBy();
}
