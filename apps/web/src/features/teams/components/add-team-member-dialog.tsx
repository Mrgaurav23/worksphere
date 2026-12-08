"use client";
import { useState } from "react";

import ConfirmCreateDialog from "@/components/shared/confirm-create-dialog";
import FormField from "@/components/ui/form-field";
import Select from "@/components/ui/select";

import { useOrganizationMembers } from "@/features/organizations/hooks/use-organization-members";
import {
  useTeamMembers,
  useAddTeamMember,
} from "@/features/teams/hooks/use-teams";

import type { Team } from "@/services/teams/team.service";

interface AddTeamMemberDialogProps {
  open: boolean;
  onClose: () => void;
  team: Team;
}

export default function AddTeamMemberDialog({
  open,
  onClose,
  team,
}: AddTeamMemberDialogProps) {
  const [selectedUserId, setSelectedUserId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch organization members
  const {
    data: organizationMembersData,
    isLoading: isLoadingOrganizationMembers,
  } = useOrganizationMembers(team.organization_id);

  // Fetch existing team members
  const {
    data: teamMembersData,
    isLoading: isLoadingTeamMembers,
  } = useTeamMembers(team.id, team.organization_id);

  const addMemberMutation = useAddTeamMember();

  const organizationMembers =
    organizationMembersData?.data ?? [];

  const teamMembers = teamMembersData?.data ?? [];

  // Exclude users already in this team
  const availableMembers = organizationMembers.filter(
    (member) =>
      !teamMembers.some(
        (teamMember) => teamMember.id === member.id
      )
  );

  const isLoading =
    isLoadingOrganizationMembers || isLoadingTeamMembers;

  const handleClose = () => {
    setSelectedUserId("");
    setErrorMessage("");
    addMemberMutation.reset();
    onClose();
  };

  const handleAddMember = async () => {
    if (!selectedUserId) {
      setErrorMessage("Please select a member.");
      return;
    }

    setErrorMessage("");

    try {
      await addMemberMutation.mutateAsync({
        teamId: team.id,
        payload: {
          organizationId: team.organization_id,
          userId: selectedUserId,
        },
      });

      handleClose();
    } catch (error) {
      console.error("Add team member error:", error);
      setErrorMessage("Failed to add member. Please try again.");
    }
  };

  return (
    <ConfirmCreateDialog
      open={open}
      onClose={handleClose}
      onConfirm={handleAddMember}
      title="Add Team Member"
      description={`Add an organization member to ${team.name}.`}
      itemType="team member"
      submitLabel="Add Member"
      isPending={addMemberMutation.isPending}
    >
      <div className="space-y-4">
        {isLoading ? (
          <p className="text-sm text-[#94A3B8]">
            Loading organization members...
          </p>
        ) : (
          <>
            {availableMembers.length > 0 ? (
              <FormField
                label="Select Member"
                htmlFor="team-member-select"
               >
                <Select
                  id="team-member-select"
                  value={selectedUserId}
                  onChange={(event) =>
                    setSelectedUserId(event.target.value)
                  }
                  disabled={addMemberMutation.isPending}
                >
                  <option value="">Choose a member</option>

                  {availableMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </Select>
              </FormField>
            ) : (
              <p className="text-sm text-[#94A3B8]">
                All organization members are already in this team.
              </p>
            )}
          </>
        )}

        {errorMessage && (
          <p className="text-sm text-red-400">
            {errorMessage}
          </p>
        )}
      </div>
    </ConfirmCreateDialog>
  );
}
