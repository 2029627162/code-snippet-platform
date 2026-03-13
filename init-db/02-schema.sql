-- MySQL 8.0+
-- Core schema for the graduation project system.

USE codesnippet_platform;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    email VARCHAR(120) NOT NULL,
    display_name VARCHAR(40) NOT NULL,
    organization VARCHAR(80) NOT NULL DEFAULT '',
    location VARCHAR(80) NOT NULL DEFAULT '',
    bio VARCHAR(500) NOT NULL DEFAULT '',
    password_hash VARCHAR(120) NOT NULL,
    role VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS snippets (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    language VARCHAR(40) NOT NULL,
    tech_category VARCHAR(60) NOT NULL,
    visibility VARCHAR(20) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    description VARCHAR(600) NOT NULL,
    excerpt VARCHAR(220) NULL,
    usage_scenario VARCHAR(400) NOT NULL,
    content_markdown LONGTEXT NULL,
    code_content LONGTEXT NOT NULL,
    cover_image_url VARCHAR(255) NULL,
    author_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    star_count INT NOT NULL DEFAULT 0,
    view_count INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_snippets_author_updated (author_id, updated_at),
    KEY idx_snippets_visibility_updated (visibility, updated_at),
    KEY idx_snippets_language (language),
    KEY idx_snippets_category (tech_category),
    CONSTRAINT fk_snippets_author FOREIGN KEY (author_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS snippet_tags (
    snippet_id BIGINT NOT NULL,
    tag_name VARCHAR(40) NOT NULL,
    PRIMARY KEY (snippet_id, tag_name),
    KEY idx_snippet_tags_name (tag_name),
    CONSTRAINT fk_snippet_tags_snippet FOREIGN KEY (snippet_id) REFERENCES snippets (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS snippet_versions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    snippet_id BIGINT NOT NULL,
    version_number INT NOT NULL,
    title VARCHAR(120) NOT NULL,
    language VARCHAR(40) NOT NULL,
    tech_category VARCHAR(60) NOT NULL,
    visibility VARCHAR(20) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    description VARCHAR(600) NOT NULL,
    excerpt VARCHAR(220) NULL,
    usage_scenario VARCHAR(400) NOT NULL,
    content_markdown LONGTEXT NULL,
    code_content LONGTEXT NOT NULL,
    cover_image_url VARCHAR(255) NULL,
    tags_snapshot VARCHAR(400) NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_snippet_versions_snippet_version (snippet_id, version_number),
    KEY idx_snippet_versions_snippet_created (snippet_id, created_at),
    CONSTRAINT fk_snippet_versions_snippet FOREIGN KEY (snippet_id) REFERENCES snippets (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS search_history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    keyword VARCHAR(120) NOT NULL,
    searched_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_search_history_user_keyword (user_id, keyword),
    KEY idx_search_history_user_searched (user_id, searched_at),
    CONSTRAINT fk_search_history_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS snippet_favorites (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    snippet_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_snippet_favorites_user_snippet (user_id, snippet_id),
    KEY idx_snippet_favorites_snippet (snippet_id),
    KEY idx_snippet_favorites_user_created (user_id, created_at),
    CONSTRAINT fk_snippet_favorites_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_snippet_favorites_snippet FOREIGN KEY (snippet_id) REFERENCES snippets (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS snippet_stars (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    snippet_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uq_snippet_stars_user_snippet (user_id, snippet_id),
    KEY idx_snippet_stars_snippet (snippet_id),
    KEY idx_snippet_stars_user_created (user_id, created_at),
    CONSTRAINT fk_snippet_stars_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_snippet_stars_snippet FOREIGN KEY (snippet_id) REFERENCES snippets (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS snippet_comments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    snippet_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    parent_comment_id BIGINT NULL,
    content VARCHAR(500) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_snippet_comments_snippet_created (snippet_id, created_at),
    KEY idx_snippet_comments_author (author_id),
    KEY idx_snippet_comments_parent (parent_comment_id),
    CONSTRAINT fk_snippet_comments_snippet FOREIGN KEY (snippet_id) REFERENCES snippets (id) ON DELETE CASCADE,
    CONSTRAINT fk_snippet_comments_author FOREIGN KEY (author_id) REFERENCES users (id),
    CONSTRAINT fk_snippet_comments_parent FOREIGN KEY (parent_comment_id) REFERENCES snippet_comments (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS snippet_reports (
    id BIGINT NOT NULL AUTO_INCREMENT,
    snippet_id BIGINT NOT NULL,
    reporter_id BIGINT NOT NULL,
    reviewer_id BIGINT NULL,
    reason VARCHAR(300) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    review_note VARCHAR(400) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    reviewed_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    KEY idx_snippet_reports_status_created (status, created_at),
    KEY idx_snippet_reports_snippet (snippet_id),
    KEY idx_snippet_reports_reporter (reporter_id),
    KEY idx_snippet_reports_reviewer (reviewer_id),
    CONSTRAINT fk_snippet_reports_snippet FOREIGN KEY (snippet_id) REFERENCES snippets (id) ON DELETE CASCADE,
    CONSTRAINT fk_snippet_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users (id),
    CONSTRAINT fk_snippet_reports_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS announcements (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    content VARCHAR(600) NOT NULL,
    level VARCHAR(20) NOT NULL,
    author_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    active BIT(1) NOT NULL DEFAULT b'1',
    revoked_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    KEY idx_announcements_created (created_at),
    KEY idx_announcements_level (level),
    KEY idx_announcements_active_created (active, created_at),
    CONSTRAINT fk_announcements_author FOREIGN KEY (author_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
