
CREATE TYPE project_status AS ENUM (
    'PLANNING',
    'ACTIVE',
    'ON_HOLD',
    'COMPLETED',
    'CANCELLED'
);

CREATE TYPE project_member_role AS ENUM (
    'PROJECT_MANAGER',
    'MEMBER',
    'VIEWER'
);

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID NOT NULL
        REFERENCES organizations(id) ON DELETE CASCADE,

    name VARCHAR(150) NOT NULL,
    description TEXT,

    status project_status NOT NULL DEFAULT 'PLANNING',

    start_date DATE,
    due_date DATE,

    created_by UUID NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT projects_id_organization_unique
        UNIQUE (id, organization_id),

    CONSTRAINT projects_created_by_membership_fk
        FOREIGN KEY (organization_id, created_by)
        REFERENCES memberships (organization_id, user_id),

    CONSTRAINT projects_date_check
        CHECK (
            start_date IS NULL
            OR due_date IS NULL
            OR due_date >= start_date
        )
);

CREATE INDEX projects_organization_id_idx
ON projects (organization_id);

CREATE INDEX projects_status_idx
ON projects (status);


CREATE TABLE project_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL,

    role project_member_role NOT NULL DEFAULT 'MEMBER',

    added_by UUID NOT NULL,

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT project_memberships_project_fk
        FOREIGN KEY (project_id, organization_id)
        REFERENCES projects (id, organization_id)
        ON DELETE CASCADE,

    CONSTRAINT project_memberships_org_user_fk
        FOREIGN KEY (organization_id, user_id)
        REFERENCES memberships (organization_id, user_id)
        ON DELETE CASCADE,

    CONSTRAINT project_memberships_added_by_fk
        FOREIGN KEY (organization_id, added_by)
        REFERENCES memberships (organization_id, user_id),

    CONSTRAINT project_memberships_unique
        UNIQUE (project_id, user_id)
);

CREATE INDEX project_memberships_user_id_idx
ON project_memberships (user_id);

CREATE INDEX project_memberships_organization_id_idx
ON project_memberships (organization_id);
