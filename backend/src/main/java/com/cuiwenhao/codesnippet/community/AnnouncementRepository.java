package com.cuiwenhao.codesnippet.community;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {

    List<Announcement> findTop5ByActiveTrueOrderByCreatedAtDesc();

    List<Announcement> findTop10ByOrderByCreatedAtDesc();

    long countByActiveTrue();
}
