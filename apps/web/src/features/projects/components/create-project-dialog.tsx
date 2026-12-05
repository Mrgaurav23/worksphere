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

import { useCreateProject } from "@/features/projects/hooks/use-projects";
import {
  createProjectSchema,
  type CreateProjectFormValues,
} from "@/features/projects/schemas/project.schema";

import type { CreateProjectRequest } from "@/services/projects/project.service";
import { getApiErrorMessage } from "@/lib/api-error";


interface CreateProjectDialogProps {
  open: boolean;
  onClose: () => void;
  organizationId: string;
}

export default function CreateProjectDialog({
  open,
  onClose,
  organizationId,
}: CreateProjectDialogProps) {
  const createProject = useCreateProject();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      startDate: "",
      dueDate: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: "",
        description: "",
        startDate: "",
        dueDate: "",
      });
    }
  }, [open, reset]);

  const onSubmit = async (values: CreateProjectFormValues) => {
    const payload: CreateProjectRequest = {
      organizationId,
      name: values.name,
      description: values.description?.trim() || null,
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
    };

    try {
      const response = await createProject.mutateAsync(payload);

      toast.success(
        response.message || "Project created successfully"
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
      title="Create New Project"
      description="Add a new project to your organization."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Project Name"
          htmlFor="project-name"
          required
          error={errors.name?.message}
        >
          <Input
            id="project-name"
            placeholder="Enter project name"
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="project-description"
          error={errors.description?.message}
        >
          <textarea
            id="project-description"
            rows={4}
            placeholder="Describe your project..."
            {...register("description")}
            className="w-full resize-none rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#0D8BFF]"
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Start Date"
            htmlFor="project-start-date"
            error={errors.startDate?.message}
          >
            <Input
              id="project-start-date"
              type="date"
              {...register("startDate")}
            />
          </FormField>

          <FormField
            label="Due Date"
            htmlFor="project-due-date"
            error={errors.dueDate?.message}
          >
            <Input
              id="project-due-date"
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
            disabled={createProject.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={createProject.isPending}
          >
            {createProject.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              "Create Project"
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
