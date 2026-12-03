-- Task status
CREATE TYPE task_status AS ENUM (
    'TODO',
    'IN_PROGRESS',
    'IN_REVIEW',
    'COMPLETED',
    'CANCELLED'
);

-- Task priority
CREATE TYPE task_priority AS ENUM (
    'LOW',
    'MEDIUM',
    'HIGH',
    'URGENT'
);

-- Main tasks table
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID NOT NULL,
    project_id UUID NOT NULL,
    milestone_id UUID,

    title VARCHAR(200) NOT NULL,
    description TEXT,

    status task_status NOT NULL DEFAULT 'TODO',
    priority task_priority NOT NULL DEFAULT 'MEDIUM',

    assigned_to UUID,
    created_by UUID NOT NULL,

    start_date DATE,
    due_date DATE,

    completed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT tasks_project_fk
        FOREIGN KEY (project_id, organization_id)
        REFERENCES projects (id, organization_id)
        ON DELETE CASCADE,

    
    CONSTRAINT tasks_milestone_fk
       FOREIGN KEY (milestone_id)
       REFERENCES milestones (id),


    CONSTRAINT tasks_created_by_fk
        FOREIGN KEY (organization_id, created_by)
        REFERENCES memberships (organization_id, user_id),

    CONSTRAINT tasks_assigned_to_fk
        FOREIGN KEY (organization_id, assigned_to)
        REFERENCES memberships (organization_id, user_id),

    CONSTRAINT tasks_date_check
        CHECK (
            start_date IS NULL
            OR due_date IS NULL
            OR due_date >= start_date
        )
);

-- Task indexes
CREATE INDEX tasks_project_id_idx
ON tasks(project_id);

CREATE INDEX tasks_organization_id_idx
ON tasks(organization_id);

CREATE INDEX tasks_assigned_to_idx
ON tasks(assigned_to);

CREATE INDEX tasks_status_idx
ON tasks(status);

CREATE INDEX tasks_priority_idx
ON tasks(priority);

CREATE INDEX tasks_due_date_idx
ON tasks(due_date);


-- Subtasks table
CREATE TABLE subtasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    task_id UUID NOT NULL,
    organization_id UUID NOT NULL,

    title VARCHAR(200) NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,

    created_by UUID NOT NULL,

    completed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT subtasks_task_fk
        FOREIGN KEY (task_id)
        REFERENCES tasks(id)
        ON DELETE CASCADE,

    CONSTRAINT subtasks_organization_fk
        FOREIGN KEY (organization_id)
        REFERENCES organizations(id)
        ON DELETE CASCADE,

    CONSTRAINT subtasks_created_by_fk
        FOREIGN KEY (organization_id, created_by)
        REFERENCES memberships(organization_id, user_id),

    CONSTRAINT subtasks_task_org_unique
        UNIQUE (id, task_id, organization_id)
);

CREATE INDEX subtasks_task_id_idx
ON subtasks(task_id);

CREATE INDEX subtasks_organization_id_idx
ON subtasks(organization_id);

ALTER TABLE milestones
ADD CONSTRAINT milestones_id_project_org_unique
UNIQUE (id, project_id, organization_id);