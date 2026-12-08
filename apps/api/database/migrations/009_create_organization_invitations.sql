CREATE TABLE organization_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  organization_id UUID NOT NULL
    REFERENCES organizations(id) ON DELETE CASCADE,

  email VARCHAR(255) NOT NULL,

  role organization_role NOT NULL DEFAULT 'TEAM_MEMBER',

  token_hash TEXT NOT NULL UNIQUE,

  status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
    CHECK (
      status IN (
        'PENDING',
        'ACCEPTED',
        'REJECTED',
        'EXPIRED'
      )
    ),

  invited_by UUID NOT NULL
    REFERENCES users(id) ON DELETE RESTRICT,

  expires_at TIMESTAMPTZ NOT NULL,

  accepted_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX organization_invitations_pending_unique
ON organization_invitations (
  organization_id,
  lower(email)
)
WHERE status = 'PENDING';

CREATE INDEX organization_invitations_org_status_idx
ON organization_invitations (organization_id, status);
