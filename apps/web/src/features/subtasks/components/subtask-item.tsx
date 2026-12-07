"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
} from "lucide-react";

import type { Subtask } from "@/services/subtasks/subtask.service";

import Button from "@/components/ui/button";
import EditSubtaskDialog from "./edit-subtask-dialog";
import DeleteSubtaskDialog from "./delete-subtask-dialog";

interface SubtaskItemProps {
  subtask: Subtask;
  onToggle: (subtask: Subtask) => void;
  isPending?: boolean;
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function SubtaskItem({
  subtask,
  onToggle,
  isPending = false,
  taskId,
  projectId,
  organizationId,
}: SubtaskItemProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const isCompleted = subtask.is_completed;

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border border-[#334155] p-3 transition-colors hover:bg-[#1E293B]/50">
        <button
          type="button"
          disabled={isPending}
          onClick={() => onToggle(subtask)}
          aria-label={
            isCompleted
              ? "Mark subtask incomplete"
              : "Mark subtask complete"
          }
          aria-pressed={isCompleted}
          className="shrink-0 text-[#0D8BFF] transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isCompleted ? (
            <CheckCircle2 size={20} />
          ) : (
            <Circle size={20} />
          )}
        </button>

        <span
          className={`min-w-0 flex-1 break-words text-sm ${
            isCompleted
              ? "text-[#64748B] line-through"
              : "text-[#F8FAFC]"
          }`}
        >
          {subtask.title}
        </span>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsEditOpen(true)}
            aria-label="Edit subtask"
          >
            <Pencil size={15} />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsDeleteOpen(true)}
            aria-label="Delete subtask"
          >
            <Trash2 size={15} className="text-[#EF4444]" />
          </Button>
        </div>
      </div>

      <EditSubtaskDialog
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        subtask={subtask}
        taskId={taskId}
        projectId={projectId}
        organizationId={organizationId}
      />

      <DeleteSubtaskDialog
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        subtask={subtask}
        taskId={taskId}
        projectId={projectId}
        organizationId={organizationId}
      />
    </>
  );
}
