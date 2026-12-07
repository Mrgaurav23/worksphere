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

import { useCreateSubtask } from "@/features/subtasks/hooks/use-subtasks";

import {
  createSubtaskSchema,
  type CreateSubtaskFormValues,
} from "@/features/subtasks/schemas/subtask.schema";

import type { CreateSubtaskRequest } from "@/services/subtasks/subtask.service";

import { getApiErrorMessage } from "@/lib/api-error";

interface CreateSubtaskDialogProps {
  open: boolean;
  onClose: () => void;
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function CreateSubtaskDialog({
  open,
  onClose,
  taskId,
  projectId,
  organizationId,
}: CreateSubtaskDialogProps) {
  const createSubtask = useCreateSubtask();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSubtaskFormValues>({
    resolver: zodResolver(createSubtaskSchema),
    defaultValues: {
      title: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({ title: "" });
    }
  }, [open, reset]);

  const onSubmit = async (values: CreateSubtaskFormValues) => {
    const payload: CreateSubtaskRequest = {
      taskId,
      projectId,
      organizationId,
      title: values.title,
    };

    try {
      const response = await createSubtask.mutateAsync(payload);

      toast.success(
        response.message || "Subtask created successfully"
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
      title="Create Subtask"
      description="Add a smaller step to this task."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          label="Subtask Title"
          htmlFor="subtask-title"
          required
          error={errors.title?.message}
        >
          <Input
            id="subtask-title"
            placeholder="Enter subtask title"
            {...register("title")}
          />
        </FormField>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#334155] pt-5 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={createSubtask.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={createSubtask.isPending}
          >
            {createSubtask.isPending ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Creating...
              </>
            ) : (
              "Create Subtask"
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
