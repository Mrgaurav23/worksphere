"use client";

import { useEffect, useState, type FormEvent } from "react";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import FormField from "@/components/ui/form-field";

import { useSendOrganizationInvitation } from "@/features/organizations/hooks/use-organization-invitations";

import type {
  SendOrganizationInvitationRequest,
} from "@/services/organizations/organization-invitation.service";

interface InviteMemberDialogProps {
  open: boolean;
  onClose: () => void;
  organizationId: string;
}

export default function InviteMemberDialog({
  open,
  onClose,
  organizationId,
}: InviteMemberDialogProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] =
    useState<SendOrganizationInvitationRequest["role"]>("TEAM_MEMBER");

  const sendInvitation = useSendOrganizationInvitation(organizationId);

  useEffect(() => {
    if (!open) {
      setEmail("");
      setRole("TEAM_MEMBER");
      sendInvitation.reset();
    }
  }, [open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: SendOrganizationInvitationRequest = {
      email: email.trim(),
      role,
    };

    sendInvitation.mutate(payload, {
      onSuccess: () => {
        setEmail("");
        setRole("TEAM_MEMBER");
        onClose();
      },
    });
  };

  const errorMessage =
    sendInvitation.error instanceof Error
      ? sendInvitation.error.message
      : sendInvitation.error
        ? "Failed to send invitation. Please try again."
        : null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Invite Organization Member"
      description="Send an email invitation to add someone to your organization."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label="Email Address"
          htmlFor="invitation-email"
          required
          helperText="An invitation link will be sent to this email address."
        >
          <Input
            id="invitation-email"
            type="email"
            placeholder="member@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={255}
            disabled={sendInvitation.isPending}
          />
        </FormField>

        <FormField
          label="Organization Role"
          htmlFor="invitation-role"
          required
        >
          <Select
            id="invitation-role"
            value={role}
            onChange={(event) =>
              setRole(
                event.target.value as SendOrganizationInvitationRequest["role"]
              )
            }
            disabled={sendInvitation.isPending}
          >
            <option value="TEAM_MEMBER">Team Member</option>
            <option value="PROJECT_MANAGER">Project Manager</option>
            <option value="ORG_ADMIN">Organization Admin</option>
            <option value="AUDITOR">Auditor</option>
          </Select>
        </FormField>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
          >
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={sendInvitation.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            isLoading={sendInvitation.isPending}
            disabled={!email.trim()}
          >
            Send Invitation
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
