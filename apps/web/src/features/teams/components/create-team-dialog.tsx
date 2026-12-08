"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import ConfirmCreateDialog from "@/components/shared/confirm-create-dialog";
import FormField from "@/components/ui/form-field";
import Input from "@/components/ui/input";

import {
  createTeamSchema,
  type CreateTeamFormValues,
} from "@/features/teams/schemas/team.schema";

import { useCreateTeam } from "@/features/teams/hooks/use-teams";

interface CreateTeamDialogProps {
  open: boolean;
  onClose: () => void;
  organizationId: string;
}

export default function CreateTeamDialog({
  open,
  onClose,
  organizationId,
}: CreateTeamDialogProps) {
  const createTeamMutation = useCreateTeam();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTeamFormValues>({
    resolver: zodResolver(createTeamSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!open) {
      reset({
        name: "",
        description: "",
      });
    }
  }, [open, reset]);

  const handleCreateTeam = async (values: CreateTeamFormValues) => {
    try {
      await createTeamMutation.mutateAsync({
        organizationId,
        name: values.name,
        description: values.description || undefined,
      });

      reset();
      onClose();
    } catch {
      // Mutation error is available through createTeamMutation.error.
    }
  };

  return (
    <ConfirmCreateDialog
      open={open}
      onClose={onClose}
      onConfirm={handleSubmit(handleCreateTeam)}
      title="Create Team"
      description="Create a new team in your organization."
      itemType="Team"
      isPending={createTeamMutation.isPending}
    >
      <div className="space-y-4">
        <FormField
          label="Team Name"
          htmlFor="team-name"
          required
        >
          <Input
            id="team-name"
            placeholder="Enter team name"
            disabled={createTeamMutation.isPending}
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-500">
              {errors.name.message}
            </p>
          )}
        </FormField>

        <FormField
          label="Description"
          htmlFor="team-description"
        >
          <Input
            id="team-description"
            placeholder="Enter team description"
            disabled={createTeamMutation.isPending}
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-500">
              {errors.description.message}
            </p>
          )}
        </FormField>

        {createTeamMutation.isError && (
          <p className="text-sm text-red-500">
            Team creation failed. Please try again.
          </p>
        )}
      </div>
    </ConfirmCreateDialog>
  );
}
