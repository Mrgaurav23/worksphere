import {
  createTeam,
  findTeamsByOrganizationId,
  findOrganizationMembership,
  findTeamById,
  addTeamMember,
  findTeamMembers,
  removeTeamMember,
  updateTeam,
  deleteTeam,
} from "../repositories/team.repository.js";

interface CreateTeamServiceInput {
  organizationId: string;
  name: string;
  description?: string;
  userId: string;
}

const ALLOWED_TEAM_CREATION_ROLES = [
  "OWNER",
  "ORG_ADMIN",
  "PROJECT_MANAGER",
];

export async function createOrganizationTeam(
  input: CreateTeamServiceInput
) {
  const name = input.name.trim();

  if (name.length < 2 || name.length > 100) {
    throw new Error("INVALID_TEAM_NAME");
  }

  const membership = await findOrganizationMembership(
    input.organizationId,
    input.userId
  );

  if (!membership) {
    throw new Error("ORGANIZATION_ACCESS_DENIED");
  }

  if (!ALLOWED_TEAM_CREATION_ROLES.includes(membership.role)) {
    throw new Error("INSUFFICIENT_PERMISSIONS");
  }

  try {
    return await createTeam({
      organizationId: input.organizationId,
      name,
      description: input.description?.trim(),
      createdBy: input.userId,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("TEAM_NAME_ALREADY_EXISTS");
    }

    throw error;
  }
}

export async function getOrganizationTeams(
  organizationId: string,
  userId: string
) {
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership) {
    throw new Error("ORGANIZATION_ACCESS_DENIED");
  }

  return findTeamsByOrganizationId(organizationId);
}

const TEAM_MANAGEMENT_ROLES = [
  "OWNER",
  "ORG_ADMIN",
  "PROJECT_MANAGER",
];

// Add member to a team
export async function addMemberToTeam(input: {
  teamId: string;
  organizationId: string;
  userId: string;
  addedBy: string;
}) {
  // Check whether team exists in this organization
  const team = await findTeamById(
    input.teamId,
    input.organizationId
  );

  if (!team) {
    throw new Error("TEAM_NOT_FOUND");
  }

  // Check actor's organization membership
  const actorMembership = await findOrganizationMembership(
    input.organizationId,
    input.addedBy
  );

  if (!actorMembership) {
    throw new Error("ORGANIZATION_ACCESS_DENIED");
  }

  if (!TEAM_MANAGEMENT_ROLES.includes(actorMembership.role)) {
    throw new Error("INSUFFICIENT_PERMISSIONS");
  }

  // Add target organization member
  try {
    const member = await addTeamMember(input);

    if (!member) {
      throw new Error("TARGET_USER_NOT_ORGANIZATION_MEMBER");
    }

    return member;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "TARGET_USER_NOT_ORGANIZATION_MEMBER"
    ) {
      throw error;
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("USER_ALREADY_IN_TEAM");
    }

    throw error;
  }
}

// Get team members
export async function getTeamMembers(input: {
  teamId: string;
  organizationId: string;
  userId: string;
}) {
  const membership = await findOrganizationMembership(
    input.organizationId,
    input.userId
  );

  if (!membership) {
    throw new Error("ORGANIZATION_ACCESS_DENIED");
  }

  const team = await findTeamById(
    input.teamId,
    input.organizationId
  );

  if (!team) {
    throw new Error("TEAM_NOT_FOUND");
  }

  return findTeamMembers(
    input.teamId,
    input.organizationId
  );
}

// Remove member from a team
export async function removeMemberFromTeam(input: {
  teamId: string;
  organizationId: string;
  userId: string;
  removedBy: string;
}) {
  const team = await findTeamById(
    input.teamId,
    input.organizationId
  );

  if (!team) {
    throw new Error("TEAM_NOT_FOUND");
  }

  const actorMembership = await findOrganizationMembership(
    input.organizationId,
    input.removedBy
  );

  if (!actorMembership) {
    throw new Error("ORGANIZATION_ACCESS_DENIED");
  }

  if (!TEAM_MANAGEMENT_ROLES.includes(actorMembership.role)) {
    throw new Error("INSUFFICIENT_PERMISSIONS");
  }

  const removed = await removeTeamMember({
    teamId: input.teamId,
    organizationId: input.organizationId,
    userId: input.userId,
  });

  if (!removed) {
    throw new Error("TEAM_MEMBER_NOT_FOUND");
  }

  return { success: true };
}


interface UpdateTeamServiceInput {
  teamId: string;
  organizationId: string;
  name: string;
  description?: string | null;
  userId: string;
}


async function verifyTeamManagementAccess(
  organizationId: string,
  userId: string
) {
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership) {
    throw new Error("ORGANIZATION_ACCESS_DENIED");
  }

  if (!TEAM_MANAGEMENT_ROLES.includes(membership.role)) {
    throw new Error("INSUFFICIENT_PERMISSIONS");
  }
}

// Update Team
export async function updateOrganizationTeam(
  input: UpdateTeamServiceInput
) {
  const name = input.name.trim();

  if (name.length < 2 || name.length > 100) {
    throw new Error("INVALID_TEAM_NAME");
  }

  await verifyTeamManagementAccess(
    input.organizationId,
    input.userId
  );

  const team = await findTeamById(
    input.teamId,
    input.organizationId
  );

  if (!team) {
    throw new Error("TEAM_NOT_FOUND");
  }

  try {
    const updatedTeam = await updateTeam({
      teamId: input.teamId,
      organizationId: input.organizationId,
      name,
      description: input.description?.trim() || null,
    });

    if (!updatedTeam) {
      throw new Error("TEAM_NOT_FOUND");
    }

    return updatedTeam;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("TEAM_NAME_ALREADY_EXISTS");
    }

    throw error;
  }
}

// Delete Team
export async function deleteOrganizationTeam(input: {
  teamId: string;
  organizationId: string;
  userId: string;
}) {
  await verifyTeamManagementAccess(
    input.organizationId,
    input.userId
  );

  const team = await findTeamById(
    input.teamId,
    input.organizationId
  );

  if (!team) {
    throw new Error("TEAM_NOT_FOUND");
  }

  const deleted = await deleteTeam(
    input.teamId,
    input.organizationId
  );

  if (!deleted) {
    throw new Error("TEAM_NOT_FOUND");
  }

  return { success: true };
}
