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

import { useUpdateProject } from "@/features/projects/hooks/use-projects";
import {
  updateProjectSchema,
  type UpdateProjectFormValues,
} from "@/features/projects/schemas/project.schema";

import type {
  Project,
  UpdateProjectRequest,
} from "@/services/projects/project.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface EditProjectDialogProps {
  open: boolean;
  onClose: () => void;
  project: Project;
}

export default function EditProjectDialog({
  open,
  onClose,
  project,
}: EditProjectDialogProps) {
  const updateProject = useUpdateProject();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateProjectFormValues>({
    resolver: zodResolver(updateProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      startDate: "",
      dueDate: "",
      status: "PLANNING",
    },
  });

  // Fill form with existing project details
  useEffect(() => {
    if (open) {
      reset({
        name: project.name,
        description: project.description ?? "",
        startDate: project.start_date?.slice(0, 10) ?? "",
        dueDate: project.due_date?.slice(0, 10) ?? "",
        status: project.status,
      });
    }
  }, [open, project, reset]);

  const onSubmit = async (values: UpdateProjectFormValues) => {
    const payload: UpdateProjectRequest = {
      organizationId: project.organization_id,
      name: values.name,
      description: values.description?.trim() || null,
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
      status: values.status,
    };

    try {
      const response = await updateProject.mutateAsync({
        projectId: project.id,
        payload,
      });

      toast.success(
        response.message || "Project updated successfully"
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
      title="Edit Project"
      description="Update your project information."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Project Name"
          htmlFor="edit-project-name"
          required
          error={errors.name?.message}
        >
          <Input
            id="edit-project-name"
            placeholder="Enter project name"
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="edit-project-description"
          error={errors.description?.message}
        >
          <textarea
            id="edit-project-description"
            rows={4}
            placeholder="Describe your project..."
            {...register("description")}
            className="w-full resize-none rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#0D8BFF]"
          />
        </FormField>

        <FormField
          label="Project Status"
          htmlFor="edit-project-status"
          required
          error={errors.status?.message}
        >
          <Select
            id="edit-project-status"
            {...register("status")}
          >
            <option value="PLANNING">Planning</option>
            <option value="ACTIVE">Active</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Start Date"
            htmlFor="edit-project-start-date"
            error={errors.startDate?.message}
          >
            <Input
              id="edit-project-start-date"
              type="date"
              {...register("startDate")}
            />
          </FormField>

          <FormField
            label="Due Date"
            htmlFor="edit-project-due-date"
            error={errors.dueDate?.message}
          >
            <Input
              id="edit-project-due-date"
              type="date"
              {...register("dueDate")}
            />
          </FormField>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={updateProject.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={updateProject.isPending}
          >
            {updateProject.isPending ? (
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
