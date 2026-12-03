ALTER TABLE task_attachments
ADD COLUMN resource_type VARCHAR(20) NOT NULL DEFAULT 'raw';

ALTER TABLE task_attachments
ADD CONSTRAINT task_attachments_resource_type_check
CHECK (resource_type IN ('image', 'raw', 'video'));
