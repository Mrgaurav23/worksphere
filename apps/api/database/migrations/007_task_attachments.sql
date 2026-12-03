CREATE TABLE task_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    task_id UUID NOT NULL,
    organization_id UUID NOT NULL,

    uploaded_by UUID NOT NULL,

    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_public_id VARCHAR(255) NOT NULL,

    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT task_attachments_task_fk
        FOREIGN KEY (task_id, organization_id)
        REFERENCES tasks (id, organization_id)
        ON DELETE CASCADE,

    CONSTRAINT task_attachments_uploader_fk
        FOREIGN KEY (organization_id, uploaded_by)
        REFERENCES memberships (organization_id, user_id),

    CONSTRAINT task_attachments_file_size_check
        CHECK (file_size > 0 AND file_size <= 10485760)
);

CREATE INDEX task_attachments_task_id_idx
    ON task_attachments(task_id);

CREATE INDEX task_attachments_organization_id_idx
    ON task_attachments(organization_id);

CREATE INDEX task_attachments_uploaded_by_idx
    ON task_attachments(uploaded_by);
