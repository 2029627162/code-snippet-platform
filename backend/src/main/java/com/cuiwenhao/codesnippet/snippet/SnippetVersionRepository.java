package com.cuiwenhao.codesnippet.snippet;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnippetVersionRepository extends JpaRepository<SnippetVersion, Long> {

    List<SnippetVersion> findAllBySnippetIdOrderByVersionNumberDesc(Long snippetId);

    Optional<SnippetVersion> findFirstBySnippetIdOrderByVersionNumberDesc(Long snippetId);

    int countBySnippetId(Long snippetId);

    Optional<SnippetVersion> findByIdAndSnippetId(Long id, Long snippetId);

    void deleteAllBySnippetId(Long snippetId);
}
