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

import { useUpdateSubtask } from "@/features/subtasks/hooks/use-subtasks";

import {
  updateSubtaskSchema,
  type UpdateSubtaskFormValues,
} from "@/features/subtasks/schemas/subtask.schema";

import type { Subtask } from "@/services/subtasks/subtask.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface EditSubtaskDialogProps {
  open: boolean;
  onClose: () => void;
  subtask: Subtask;
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function EditSubtaskDialog({
  open,
  onClose,
  subtask,
  taskId,
  projectId,
  organizationId,
}: EditSubtaskDialogProps) {
  const updateSubtask = useUpdateSubtask();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateSubtaskFormValues>({
    resolver: zodResolver(updateSubtaskSchema),
    defaultValues: {
      title: subtask.title,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: subtask.title,
      });
    }
  }, [open, subtask, reset]);

  const onSubmit = async (values: UpdateSubtaskFormValues) => {
    try {
      const response = await updateSubtask.mutateAsync({
        subtaskId: subtask.id,
        taskId,
        payload: {
          projectId,
          organizationId,
          title: values.title,
        },
      });

      toast.success(
        response.message || "Subtask updated successfully"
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
      title="Edit Subtask"
      description="Update the title of this subtask."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Subtask Title"
          htmlFor="edit-subtask-title"
          required
          error={errors.title?.message}
        >
          <Input
            id="edit-subtask-title"
            placeholder="Enter subtask title"
            {...register("title")}
          />
        </FormField>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={updateSubtask.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={updateSubtask.isPending}
          >
            {updateSubtask.isPending ? (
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
