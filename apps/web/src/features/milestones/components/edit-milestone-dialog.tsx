"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import FormField from "@/components/ui/form-field";
import Select from "@/components/ui/select";

import { useUpdateMilestone } from "@/features/milestones/hooks/use-milestones";
import {
  updateMilestoneSchema,
  type UpdateMilestoneFormValues,
} from "@/features/milestones/schemas/milestone.schema";

import type {
  Milestone,
  UpdateMilestoneRequest,
} from "@/services/milestones/milestone.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface EditMilestoneDialogProps {
  open: boolean;
  onClose: () => void;
  milestone: Milestone;
}

export default function EditMilestoneDialog({
  open,
  onClose,
  milestone,
}: EditMilestoneDialogProps) {
  const updateMilestone = useUpdateMilestone();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateMilestoneFormValues>({
    resolver: zodResolver(updateMilestoneSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "NOT_STARTED",
      dueDate: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: milestone.name,
        description: milestone.description ?? "",
        status: milestone.status,
        dueDate: milestone.due_date?.slice(0, 10) ?? "",
      });
    }
  }, [open, milestone, reset]);

  const onSubmit = async (values: UpdateMilestoneFormValues) => {
    const payload: UpdateMilestoneRequest = {
      projectId: milestone.project_id,
      organizationId: milestone.organization_id,
      name: values.name,
      description: values.description.trim() || null,
      status: values.status,
      dueDate: values.dueDate || null,
    };

    try {
      const response = await updateMilestone.mutateAsync({
        milestoneId: milestone.id,
        payload,
      });

      toast.success(
        response.message || "Milestone updated successfully"
      );

      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit Milestone"
      description="Update your milestone information."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Milestone Name"
          htmlFor="edit-milestone-name"
          required
          error={errors.name?.message}
        >
          <Input
            id="edit-milestone-name"
            placeholder="Enter milestone name"
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="edit-milestone-description"
          error={errors.description?.message}
        >
          <textarea
            id="edit-milestone-description"
            rows={4}
            placeholder="Describe this milestone..."
            {...register("description")}
            className="w-full resize-none rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#0D8BFF]"
          />
        </FormField>

        <FormField
          label="Milestone Status"
          htmlFor="edit-milestone-status"
          required
          error={errors.status?.message}
        >
          <Select
            id="edit-milestone-status"
            {...register("status")}
          >
            <option value="NOT_STARTED">Not Started</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="BLOCKED">Blocked</option>
          </Select>
        </FormField>

        <FormField
          label="Due Date"
          htmlFor="edit-milestone-due-date"
          error={errors.dueDate?.message}
        >
          <Input
            id="edit-milestone-due-date"
            type="date"
            {...register("dueDate")}
          />
        </FormField>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={updateMilestone.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={updateMilestone.isPending}
          >
            {updateMilestone.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Updating...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
