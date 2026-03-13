SET @has_updated_at := (
    SELECT COUNT(*)
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'announcements'
      AND COLUMN_NAME = 'updated_at'
);

SET @add_updated_at_sql := IF(
    @has_updated_at = 0,
    'ALTER TABLE announcements ADD COLUMN updated_at DATETIME(6) NULL AFTER created_at',
    'SELECT 1'
);

PREPARE add_updated_at_stmt FROM @add_updated_at_sql;
EXECUTE add_updated_at_stmt;
DEALLOCATE PREPARE add_updated_at_stmt;

UPDATE announcements
SET updated_at = created_at
WHERE updated_at IS NULL;

UPDATE announcements
SET active = b'1'
WHERE revoked_at IS NULL;

ALTER TABLE announcements
    MODIFY COLUMN updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    MODIFY COLUMN active BIT(1) NOT NULL DEFAULT b'1';
