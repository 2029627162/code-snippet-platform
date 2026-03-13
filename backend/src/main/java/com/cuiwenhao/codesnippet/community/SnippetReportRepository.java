package com.cuiwenhao.codesnippet.community;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SnippetReportRepository extends JpaRepository<SnippetReport, Long> {

    List<SnippetReport> findAllByOrderByCreatedAtDesc();

    List<SnippetReport> findAllByStatusOrderByCreatedAtDesc(ReportStatus status);

    void deleteAllBySnippetId(Long snippetId);

    long countByStatus(ReportStatus status);
}
