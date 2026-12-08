import {
  createOrganizationWithOwner,
  findOrganizationsByUserId,
  findOrganizationMembers,
} from "../repositories/organization.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";

interface CreateOrganizationInput {
  name: string;
  userId: string;
}

// Reusable slug generator
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function createOrganization(
  input: CreateOrganizationInput
) {
  const name = input.name.trim();

  if (name.length < 2 || name.length > 150) {
    throw new Error("INVALID_ORGANIZATION_NAME");
  }

  const slug = generateSlug(name);

  if (!slug) {
    throw new Error("INVALID_ORGANIZATION_NAME_WITH_SLUG");
  }

  try {
    return await createOrganizationWithOwner({
      name,
      slug,
      createdBy: input.userId,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("ORGANIZATION_SLUG_ALREADY_EXISTS");
    }

    throw error;
  }
}

export async function getUserOrganizations(userId: string) {
  if (!userId) {
    throw new Error("USER_ID_REQUIRED");
  }

  return findOrganizationsByUserId(userId);
}

export async function getOrganizationMembers(
  organizationId: string,
  userId: string
) {
  if (!organizationId || !userId) {
    throw new Error("ORGANIZATION_ID_AND_USER_ID_REQUIRED");
  }

  // Verify requester is an active member of this organization
  const membership = await findOrganizationMembership(
    organizationId,
    userId
  );

  if (!membership) {
    throw new Error("ORGANIZATION_ACCESS_DENIED");
  }

  return findOrganizationMembers(organizationId);
}