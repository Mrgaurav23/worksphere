
"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import Dialog from "@/components/layout/dialog";
import Button from "@/components/ui/button";

import { useDeleteTask } from "@/features/tasks/hooks/use-tasks";
import { getApiErrorMessage } from "@/lib/api-error";

import type { Task } from "@/services/tasks/task.service";

interface DeleteTaskDialogProps {
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void;
  task: Task;
}

export default function DeleteTaskDialog({
  open,
  onClose,
  onDeleted,
  task,
}: DeleteTaskDialogProps) {
  const deleteTask = useDeleteTask();
  const [confirmation, setConfirmation] = useState("");

  const handleDelete = async () => {
    if (confirmation !== task.title) return;

    try {
      const response = await deleteTask.mutateAsync({
        taskId: task.id,
        projectId: task.project_id,
        organizationId: task.organization_id,
      });

      toast.success(response.message || "Task deleted successfully");

      setConfirmation("");
      onClose();
      onDeleted?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleClose = () => {
    if (deleteTask.isPending) return;

    setConfirmation("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Delete Task"
      description="This action cannot be undone."
      maxWidth="md"
    >
      <div className="space-y-5">
        <div className="flex gap-3 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4">
          <AlertTriangle
            size={22}
            className="shrink-0 text-[#EF4444]"
          />

          <div>
            <p className="font-medium text-[#F8FAFC]">
              Are you sure you want to delete this task?
            </p>

            <p className="mt-1 text-sm text-[#94A3B8]">
              You are about to delete{" "}
              <span className="font-semibold text-[#F8FAFC]">
                {task.title}
              </span>
              . This action cannot be undone.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="delete-task-confirmation"
            className="mb-2 block text-sm font-medium text-[#F8FAFC]"
          >
            Type <span className="text-[#EF4444]">{task.title}</span>{" "}
            to confirm deletion.
          </label>

          <input
            id="delete-task-confirmation"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            placeholder="Enter task title"
            disabled={deleteTask.isPending}
            className="h-10 w-full rounded-lg border border-[#334155] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#EF4444]"
          />
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={deleteTask.isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            disabled={
              confirmation !== task.title ||
              deleteTask.isPending
            }
            onClick={handleDelete}
          >
            {deleteTask.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete Task
              </>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
