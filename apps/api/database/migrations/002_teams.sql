CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID NOT NULL
        REFERENCES organizations(id) ON DELETE CASCADE,

    name VARCHAR(100) NOT NULL,
    description TEXT,

    created_by UUID NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT teams_id_organization_unique
        UNIQUE (id, organization_id),

    CONSTRAINT teams_created_by_membership_fk
        FOREIGN KEY (organization_id, created_by)
        REFERENCES memberships (organization_id, user_id)
);

CREATE UNIQUE INDEX teams_organization_name_unique
ON teams (organization_id, LOWER(name));

CREATE INDEX teams_organization_id_idx
ON teams (organization_id);


CREATE TABLE team_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    team_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL,

    added_by UUID NOT NULL,

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT team_memberships_team_fk
        FOREIGN KEY (team_id, organization_id)
        REFERENCES teams (id, organization_id)
        ON DELETE CASCADE,

    CONSTRAINT team_memberships_org_user_fk
        FOREIGN KEY (organization_id, user_id)
        REFERENCES memberships (organization_id, user_id)
        ON DELETE CASCADE,

    CONSTRAINT team_memberships_added_by_fk
        FOREIGN KEY (organization_id, added_by)
        REFERENCES memberships (organization_id, user_id),

    CONSTRAINT team_memberships_unique
        UNIQUE (team_id, user_id)
);

CREATE INDEX team_memberships_user_id_idx
ON team_memberships (user_id);

CREATE INDEX team_memberships_organization_id_idx
ON team_memberships (organization_id);