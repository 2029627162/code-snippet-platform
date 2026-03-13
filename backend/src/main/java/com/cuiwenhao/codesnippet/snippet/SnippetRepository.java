package com.cuiwenhao.codesnippet.snippet;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnippetRepository extends JpaRepository<Snippet, Long> {

    List<Snippet> findAllByAuthorIdOrderByUpdatedAtDesc(Long authorId);

    List<Snippet> findAllByVisibilityOrderByUpdatedAtDesc(SnippetVisibility visibility);
}
