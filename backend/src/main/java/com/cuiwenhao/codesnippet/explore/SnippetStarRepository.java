package com.cuiwenhao.codesnippet.explore;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnippetStarRepository extends JpaRepository<SnippetStar, Long> {

    boolean existsByUserIdAndSnippetId(Long userId, Long snippetId);

    Optional<SnippetStar> findByUserIdAndSnippetId(Long userId, Long snippetId);

    void deleteAllBySnippetId(Long snippetId);

    long countBy();
}
