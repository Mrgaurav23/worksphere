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

import { useCreateMilestone } from "@/features/milestones/hooks/use-milestones";

import {
  createMilestoneSchema,
  type CreateMilestoneFormValues,
} from "@/features/milestones/schemas/milestone.schema";

import type { CreateMilestoneRequest } from "@/services/milestones/milestone.service";
import { getApiErrorMessage } from "@/lib/api-error";

interface CreateMilestoneDialogProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  organizationId: string;
}

export default function CreateMilestoneDialog({
  open,
  onClose,
  projectId,
  organizationId,
}: CreateMilestoneDialogProps) {
  const createMilestone = useCreateMilestone();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateMilestoneFormValues>({
    resolver: zodResolver(createMilestoneSchema),
    defaultValues: {
      name: "",
      description: "",
      dueDate: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: "",
        description: "",
        dueDate: "",
      });
    }
  }, [open, reset]);

  const onSubmit = async (values: CreateMilestoneFormValues) => {
    const payload: CreateMilestoneRequest = {
      projectId,
      organizationId,
      name: values.name,
      description: values.description?.trim() || null,
      dueDate: values.dueDate || null,
    };

    try {
      const response = await createMilestone.mutateAsync(payload);

      toast.success(
        response.message || "Milestone created successfully"
      );

      reset();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Create New Milestone"
      description="Add an important milestone to your selected project."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Milestone Name"
          htmlFor="milestone-name"
          required
          error={errors.name?.message}
        >
          <Input
            id="milestone-name"
            placeholder="Enter milestone name"
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="milestone-description"
          error={errors.description?.message}
        >
          <textarea
            id="milestone-description"
            rows={4}
            placeholder="Describe this milestone..."
            {...register("description")}
            className="w-full resize-none rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#0D8BFF]"
          />
        </FormField>

        <FormField
          label="Due Date"
          htmlFor="milestone-due-date"
          error={errors.dueDate?.message}
        >
          <Input
            id="milestone-due-date"
            type="date"
            {...register("dueDate")}
          />
        </FormField>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={createMilestone.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={createMilestone.isPending}
          >
            {createMilestone.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              "Create Milestone"
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
