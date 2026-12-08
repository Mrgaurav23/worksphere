
import { randomBytes, createHash } from "node:crypto";

import {
  createInvitation,
  findPendingInvitation,
  findInvitationByTokenHash,
  findOrganizationInvitations,
  findActiveOrganizationMemberByEmail,
  acceptInvitationTransaction,
  rejectInvitationTransaction,
  cancelOrganizationInvitation,
  resendOrganizationInvitation,
} from "../repositories/organization-invitation.repository.js";

import { findOrganizationMembership } from "../repositories/team.repository.js";
import { 
  findOrganizationById,
  findOrganizationInviterById,
} from "../repositories/organization.repository.js";
import { sendInvitationEmail } from "./email.service.js";

const INVITATION_EXPIRY_DAYS = 7;

const INVITABLE_ROLES = [
  "ORG_ADMIN",
  "PROJECT_MANAGER",
  "TEAM_MEMBER",
  "AUDITOR",
];

function hashInvitationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

function getExpiryDate(): Date {
  return new Date(
    Date.now() + INVITATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000
  );
}

async function verifyInvitationManager(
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

  if (!["OWNER", "ORG_ADMIN"].includes(membership.role)) {
    throw new Error("INSUFFICIENT_PERMISSIONS");
  }

  return membership;
}

async function deliverInvitationEmail(input: {
  email: string;
  organizationId: string;
  inviterId: string;
  role: string;
  token: string;
  expiresAt: Date;
}) {
  const [organization, inviter] = await Promise.all([
    findOrganizationById(input.organizationId),
    findOrganizationInviterById(input.inviterId),
  ]);

  if (!organization) {
    throw new Error("ORGANIZATION_NOT_FOUND");
  }

  if (!inviter) {
    throw new Error("INVITER_NOT_FOUND");
  }

  await sendInvitationEmail({
    to: input.email,
    organizationName: organization.name,
    inviterName: inviter.name,
    role: input.role,
    token: input.token,
    expiresAt: input.expiresAt,
  });
}

export async function sendOrganizationInvitation(input: {
  organizationId: string;
  userId: string;
  email: string;
  role: string;
}) {
  const email = input.email.trim().toLowerCase();

  if (!input.organizationId || !input.userId || !email) {
    throw new Error("INVITATION_FIELDS_REQUIRED");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("INVALID_INVITATION_EMAIL");
  }

  if (!INVITABLE_ROLES.includes(input.role)) {
    throw new Error("INVALID_INVITATION_ROLE");
  }

  await verifyInvitationManager(input.organizationId, input.userId);

  const existingMember = await findActiveOrganizationMemberByEmail(
    input.organizationId,
    email
  );

  if (existingMember) {
    throw new Error("USER_ALREADY_ORGANIZATION_MEMBER");
  }

  const existingInvitation = await findPendingInvitation(
    input.organizationId,
    email
  );

  if (existingInvitation) {
    throw new Error("PENDING_INVITATION_ALREADY_EXISTS");
  }

  const token = generateToken();
  const tokenHash = hashInvitationToken(token);
  const expiresAt = getExpiryDate();

  try {
    const invitation = await createInvitation({
      organizationId: input.organizationId,
      email,
      role: input.role,
      tokenHash,
      invitedBy: input.userId,
      expiresAt,
    });

    await deliverInvitationEmail({
      email,
      organizationId: input.organizationId,
      inviterId: input.userId,
      role: input.role,
      token,
      expiresAt,
    });

    return invitation;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("PENDING_INVITATION_ALREADY_EXISTS");
    }

    throw error;
  }
}

export async function getOrganizationInvitations(input: {
  organizationId: string;
  userId: string;
}) {
  await verifyInvitationManager(input.organizationId, input.userId);

  return findOrganizationInvitations(input.organizationId);
}

export async function acceptOrganizationInvitation(input: {
  token: string;
  userId: string;
}) {
  if (!input.token || !input.userId) {
    throw new Error("INVITATION_TOKEN_AND_USER_ID_REQUIRED");
  }

  const tokenHash = hashInvitationToken(input.token);
  const invitation = await findInvitationByTokenHash(tokenHash);

  if (!invitation) {
    throw new Error("INVITATION_NOT_FOUND");
  }

  return acceptInvitationTransaction({
    invitationId: invitation.id,
    userId: input.userId,
  });
}

export async function rejectOrganizationInvitation(input: {
  token: string;
  userId: string;
}) {
  if (!input.token || !input.userId) {
    throw new Error("INVITATION_TOKEN_AND_USER_ID_REQUIRED");
  }

  return rejectInvitationTransaction({
    tokenHash: hashInvitationToken(input.token),
    userId: input.userId,
  });
}

export async function cancelOrganizationInvitationService(input: {
  organizationId: string;
  invitationId: string;
  userId: string;
}) {
  await verifyInvitationManager(input.organizationId, input.userId);

  const result = await cancelOrganizationInvitation(
    input.organizationId,
    input.invitationId
  );

  if (!result) {
    throw new Error("INVITATION_NOT_FOUND_OR_NOT_PENDING");
  }

  return result;
}

export async function resendOrganizationInvitationService(input: {
  organizationId: string;
  invitationId: string;
  userId: string;
}) {
  await verifyInvitationManager(input.organizationId, input.userId);

  const invitations = await findOrganizationInvitations(
    input.organizationId
  );

  const invitation = invitations.find(
    (item: { id: string }) => item.id === input.invitationId
  );

  if (!invitation) {
    throw new Error("INVITATION_NOT_FOUND");
  }

  if (!["PENDING", "EXPIRED"].includes(invitation.status)) {
    throw new Error("INVITATION_CANNOT_BE_RESENT");
  }

  const token = generateToken();
  const tokenHash = hashInvitationToken(token);
  const expiresAt = getExpiryDate();

  const updatedInvitation = await resendOrganizationInvitation({
    organizationId: input.organizationId,
    invitationId: input.invitationId,
    tokenHash,
    expiresAt,
  });

  await deliverInvitationEmail({
    email: invitation.email,
    organizationId: input.organizationId,
    inviterId: input.userId,
    role: invitation.role,
    token,
    expiresAt,
  });

  return updatedInvitation;
}
