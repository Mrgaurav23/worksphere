"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import Dialog from "@/components/layout/dialog";
import Input from "@/components/ui/input";
import Select from "@/components/ui/select";
import Button from "@/components/ui/button";
import FormField from "@/components/ui/form-field";

import { useUpdateTask } from "@/features/tasks/hooks/use-tasks";
import { useMilestones } from "@/features/milestones/hooks/use-milestones";

import {
  updateTaskSchema,
  type UpdateTaskFormValues,
} from "@/features/tasks/schemas/task.schema";

import type {
  Task,
  UpdateTaskRequest,
} from "@/services/tasks/task.service";

import { getApiErrorMessage } from "@/lib/api-error";


interface EditTaskDialogProps {
  open: boolean;
  onClose: () => void;
  task: Task;
}

export default function EditTaskDialog({
  open,
  onClose,
  task,
}: EditTaskDialogProps) {
  const updateTask = useUpdateTask();

  const {
    data: milestonesData,
    isLoading: milestonesLoading,
  } = useMilestones(task.project_id, task.organization_id);

  const milestones = milestonesData?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateTaskFormValues>({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: {
      projectId: task.project_id,
      title: task.title,
      description: task.description ?? "",
      priority: task.priority,
      status: task.status,
      milestoneId: task.milestone_id ?? "",
      assignedTo: task.assigned_to ?? "",
      startDate: task.start_date?.slice(0, 10) ?? "",
      dueDate: task.due_date?.slice(0, 10) ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        projectId: task.project_id,
        title: task.title,
        description: task.description ?? "",
        priority: task.priority,
        status: task.status,
        milestoneId: task.milestone_id ?? "",
        assignedTo: task.assigned_to ?? "",
        startDate: task.start_date?.slice(0, 10) ?? "",
        dueDate: task.due_date?.slice(0, 10) ?? "",
      });
    }
  }, [open, task, reset]);

  const onSubmit = async (values: UpdateTaskFormValues) => {
    const payload: UpdateTaskRequest = {
      projectId: task.project_id,
      organizationId: task.organization_id,
      title: values.title,
      description: values.description?.trim() || null,
      priority: values.priority,
      status: values.status,
      milestoneId: values.milestoneId || null,
      assignedTo: task.assigned_to,
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
    };

    try {
      const response = await updateTask.mutateAsync({
        taskId: task.id,
        payload,
      });

      toast.success(response.message || "Task updated successfully");
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit Task"
      description="Update your task information."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Task Title"
          htmlFor="edit-task-title"
          required
          error={errors.title?.message}
        >
          <Input
            id="edit-task-title"
            placeholder="Enter task title"
            {...register("title")}
          />
        </FormField>

        <FormField
          label="Description"
          htmlFor="edit-task-description"
          error={errors.description?.message}
        >
          <textarea
            id="edit-task-description"
            rows={4}
            placeholder="Describe your task..."
            {...register("description")}
            className="w-full resize-none rounded-lg border border-[#334155] bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#0D8BFF]"
          />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Status" htmlFor="edit-task-status">
            <Select id="edit-task-status" {...register("status")}>
              <option value="TODO">To Do</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </Select>
          </FormField>

          <FormField label="Priority" htmlFor="edit-task-priority">
            <Select id="edit-task-priority" {...register("priority")}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </Select>
          </FormField>
        </div>

        <FormField label="Milestone" htmlFor="edit-task-milestone">
          <Select
            id="edit-task-milestone"
            disabled={milestonesLoading}
            {...register("milestoneId")}
          >
            <option value="">No milestone</option>

            {milestones.map((milestone) => (
              <option key={milestone.id} value={milestone.id}>
                {milestone.name}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Start Date" htmlFor="edit-task-start-date">
            <Input
              id="edit-task-start-date"
              type="date"
              {...register("startDate")}
            />
          </FormField>

          <FormField
            label="Due Date"
            htmlFor="edit-task-due-date"
            error={errors.dueDate?.message}
          >
            <Input
              id="edit-task-due-date"
              type="date"
              {...register("dueDate")}
            />
          </FormField>
        </div>

        <FormField
          label="Assigned To"
          htmlFor="edit-task-assigned"
          helperText="Member assignment will be available after Teams integration."
        >
          <Select id="edit-task-assigned" disabled value="">
            <option value="">Unassigned / Existing assignment unchanged</option>
          </Select>
        </FormField>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={updateTask.isPending}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={updateTask.isPending}>
            {updateTask.isPending ? (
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
