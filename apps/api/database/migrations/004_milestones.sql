CREATE TYPE milestone_status AS ENUM (
    'NOT_STARTED',
    'IN_PROGRESS',
    'COMPLETED',
    'BLOCKED'
);

CREATE TABLE milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_id UUID NOT NULL,
    organization_id UUID NOT NULL,

    name VARCHAR(150) NOT NULL,
    description TEXT,

    status milestone_status NOT NULL DEFAULT 'NOT_STARTED',

    due_date DATE,
    completed_at TIMESTAMPTZ,

    created_by UUID NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT milestones_project_fk
      FOREIGN KEY (project_id, organization_id)
      REFERENCES projects (id, organization_id)
      ON DELETE CASCADE,

    CONSTRAINT milestones_created_by_fk
      FOREIGN KEY (organization_id, created_by)
      REFERENCES memberships (organization_id, user_id)
);

CREATE UNIQUE INDEX milestones_project_name_unique
ON milestones (project_id, LOWER(name));

CREATE INDEX milestones_project_id_idx
ON milestones (project_id);

CREATE INDEX milestones_organization_id_idx
ON milestones (organization_id);

CREATE INDEX milestones_status_idx
ON milestones (status);

CREATE INDEX milestones_due_date_idx
ON milestones (due_date);
