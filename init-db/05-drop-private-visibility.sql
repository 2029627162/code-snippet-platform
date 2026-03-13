USE codesnippet_platform;

UPDATE snippets
SET visibility = 'DRAFT'
WHERE visibility = 'PRIVATE';

UPDATE snippet_versions
SET visibility = 'DRAFT'
WHERE visibility = 'PRIVATE';

ALTER TABLE snippets
    MODIFY COLUMN visibility VARCHAR(20) NOT NULL;

ALTER TABLE snippet_versions
    MODIFY COLUMN visibility VARCHAR(20) NOT NULL;
