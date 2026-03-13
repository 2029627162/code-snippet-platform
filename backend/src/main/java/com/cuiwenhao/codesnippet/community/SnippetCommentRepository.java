package com.cuiwenhao.codesnippet.community;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnippetCommentRepository extends JpaRepository<SnippetComment, Long> {

    List<SnippetComment> findAllBySnippetIdOrderByCreatedAtDesc(Long snippetId);

    List<SnippetComment> findTop12ByOrderByCreatedAtDesc();

    void deleteAllBySnippetId(Long snippetId);

    long countBy();
}
