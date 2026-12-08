"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import ConfirmEditDialog from "@/components/shared/confirm-edit-dialog";
import FormField from "@/components/ui/form-field";
import Input from "@/components/ui/input";

import {
  updateTeamSchema,
  type UpdateTeamFormValues,
} from "@/features/teams/schemas/team.schema";

import { useUpdateTeam } from "@/features/teams/hooks/use-teams";
import type { Team } from "@/services/teams/team.service";

interface EditTeamDialogProps {
  open: boolean;
  onClose: () => void;
  team: Team;
}

export default function EditTeamDialog({
  open,
  onClose,
  team,
}: EditTeamDialogProps) {
  const updateTeamMutation = useUpdateTeam();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateTeamFormValues>({
    resolver: zodResolver(updateTeamSchema),
    defaultValues: {
      name: team.name,
      description: team.description ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: team.name,
        description: team.description ?? "",
      });
    }
  }, [open, team, reset]);

  const handleUpdateTeam = async (
    values: UpdateTeamFormValues
  ) => {
    try {
      await updateTeamMutation.mutateAsync({
        teamId: team.id,
        payload: {
          organizationId: team.organization_id,
          name: values.name,
          description: values.description || null,
        },
      });

      reset();
      onClose();
    } catch {
      // Mutation error is displayed below.
    }
  };

  return (
    <ConfirmEditDialog
      open={open}
      onClose={onClose}
      onConfirm={handleSubmit(handleUpdateTeam)}
      title="Edit Team"
      description={`Update details for ${team.name}.`}
      itemType="Team"
      isPending={updateTeamMutation.isPending}
    >
      <div>
        <FormField
          label="Team Name"
          htmlFor="edit-team-name"
          required
        >
          <Input
            id="edit-team-name"
            placeholder="Enter team name"
            disabled={updateTeamMutation.isPending}
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-500">
              {errors.name.message}
            </p>
          )}
        </FormField>
      </div>

      <div>
        <FormField
          label="Description"
          htmlFor="edit-team-description"
        >
          <Input
            id="edit-team-description"
            placeholder="Enter team description"
            disabled={updateTeamMutation.isPending}
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-500">
              {errors.description.message}
            </p>
          )}
        </FormField>
      </div>

      {updateTeamMutation.isError && (
        <p className="text-sm text-red-500">
          Team update failed. Please try again.
        </p>
      )}
    </ConfirmEditDialog>
  );
}
