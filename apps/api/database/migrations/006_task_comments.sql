ALTER TABLE tasks
ADD CONSTRAINT tasks_id_organization_unique
UNIQUE (id, organization_id);

CREATE TABLE task_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    task_id UUID NOT NULL,
    organization_id UUID NOT NULL,

    user_id UUID NOT NULL,

    content TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT task_comments_task_fk
        FOREIGN KEY (task_id, organization_id)
        REFERENCES tasks (id, organization_id)
        ON DELETE CASCADE,

    CONSTRAINT task_comments_user_fk
        FOREIGN KEY (organization_id, user_id)
        REFERENCES memberships (organization_id, user_id),

    CONSTRAINT task_comments_content_check
        CHECK (LENGTH(TRIM(content)) BETWEEN 1 AND 5000)
);

CREATE INDEX task_comments_task_id_idx
ON task_comments(task_id);

CREATE INDEX task_comments_organization_id_idx
ON task_comments(organization_id);

CREATE INDEX task_comments_user_id_idx
ON task_comments(user_id);
