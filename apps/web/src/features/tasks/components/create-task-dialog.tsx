"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import Button from "@/components/ui/button";
import FormField from "@/components/ui/form-field";

import { useProjects } from "@/features/projects/hooks/use-projects";
import { useMilestones } from "@/features/milestones/hooks/use-milestones";
import { useCreateTask } from "@/features/tasks/hooks/use-tasks";

import {
  createTaskSchema,
  type CreateTaskFormValues,
} from "@/features/tasks/schemas/task.schema";

import type { CreateTaskRequest } from "@/services/tasks/task.service";
import { useAppSelector } from "@/redux/hooks";
import { getApiErrorMessage } from "@/lib/api-error";

interface CreateTaskDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateTaskDialog({
  open,
  onClose,
}: CreateTaskDialogProps) {
  const organizationId = useAppSelector(
    (state) => state.organization.activeOrganizationId
  );

  const [selectedProjectId, setSelectedProjectId] = useState("");

  const createTask = useCreateTask();

  const {
    data: projectsData,
    isLoading: projectsLoading,
  } = useProjects(organizationId);

  const projects = projectsData?.data ?? [];

  const {
    data: milestonesData,
    isLoading: milestonesLoading,
  } = useMilestones(
    selectedProjectId || null,
    organizationId
  );

  const milestones = milestonesData?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      projectId: "",
      title: "",
      description: "",
      priority: "MEDIUM",
      milestoneId: "",
      assignedTo: "",
      startDate: "",
      dueDate: "",
    },
  });

  const projectId = watch("projectId");

  useEffect(() => {
    setSelectedProjectId(projectId);
    setValue("milestoneId", "");
  }, [projectId, setValue]);

  useEffect(() => {
    if (open) {
      reset({
        projectId: "",
        title: "",
        description: "",
        priority: "MEDIUM",
        milestoneId: "",
        assignedTo: "",
        startDate: "",
        dueDate: "",
      });

      setSelectedProjectId("");
    }
  }, [open, reset]);

  const onSubmit = async (values: CreateTaskFormValues) => {
    if (!organizationId) {
      toast.error("Please select an organization.");
      return;
    }

    const payload: CreateTaskRequest = {
      projectId: values.projectId,
      organizationId,
      title: values.title,
      description: values.description?.trim() || null,
      priority: values.priority,
      milestoneId: values.milestoneId || null,
      assignedTo: null,
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
    };

    try {
      const response = await createTask.mutateAsync(payload);

      toast.success(response.message || "Task created successfully");

      reset();
      setSelectedProjectId("");
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Create New Task"
      description="Add a task to one of your organization projects."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Project"
          htmlFor="task-project"
          required
          error={errors.projectId?.message}
        >
          <Select
            id="task-project"
            disabled={projectsLoading || projects.length === 0}
            {...register("projectId")}
          >
            <option value="">
              {projectsLoading ? "Loading projects..." : "Select project"}
            </option>

            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          label="Task Title"
          htmlFor="task-title"
          required
          error={errors.title?.message}
        >
          <Input
            id="task-title"
            placeholder="Enter task title"
            {...register("title")}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="task-description"
          error={errors.description?.message}
        >
          <textarea
            id="task-description"
            rows={4}
            placeholder="Describe your task..."
            {...register("description")}
            className="w-full resize-none rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#0D8BFF]"
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Priority" htmlFor="task-priority">
            <Select
              id="task-priority"
              {...register("priority")}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </Select>
          </FormField>

          <FormField label="Milestone" htmlFor="task-milestone">
            <Select
              id="task-milestone"
              disabled={!projectId || milestonesLoading}
              {...register("milestoneId")}
            >
              <option value="">
                {!projectId
                  ? "Select project first"
                  : milestonesLoading
                    ? "Loading milestones..."
                    : "No milestone"}
              </option>

              {milestones.map((milestone) => (
                <option key={milestone.id} value={milestone.id}>
                  {milestone.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField
          label="Assigned To"
          htmlFor="task-assigned-to"
          helperText="Team member assignment will be available after Teams integration."
        >
          <Select
            id="task-assigned-to"
            disabled
            value=""
            onChange={() => undefined}
          >
            <option value="">Unassigned</option>
          </Select>
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Start Date" htmlFor="task-start-date">
            <Input
              id="task-start-date"
              type="date"
              {...register("startDate")}
            />
          </FormField>

          <FormField
            label="Due Date"
            htmlFor="task-due-date"
            error={errors.dueDate?.message}
          >
            <Input
              id="task-due-date"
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
            disabled={createTask.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={
              createTask.isPending ||
              projectsLoading ||
              projects.length === 0
            }
          >
            {createTask.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              "Create Task"
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
