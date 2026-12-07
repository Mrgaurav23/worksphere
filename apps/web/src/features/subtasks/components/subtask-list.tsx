
"use client";

import { useMemo, useState } from "react";
import { ListChecks, Plus } from "lucide-react";

import {
  useSubtasks,
  useToggleSubtaskCompletion,
} from "@/features/subtasks/hooks/use-subtasks";

import type { Subtask } from "@/services/subtasks/subtask.service";

import QueryState from "@/components/shared/query-state";
import ProgressBar from "@/components/layout/progress";
import Badge from "@/components/layout/badge";
import Button from "@/components/ui/button";

import CreateSubtaskDialog from "./create-subtask-dialog";
import SubtaskItem from "./subtask-item";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/layout/card";

interface SubtaskListProps {
  taskId: string;
  projectId: string;
  organizationId: string;
}

export default function SubtaskList({
  taskId,
  projectId,
  organizationId,
}: SubtaskListProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const {
    data: subtasksResponse,
    isLoading,
    isError,
    refetch,
  } = useSubtasks(taskId, projectId, organizationId);

  const toggleMutation = useToggleSubtaskCompletion();

  const subtasks = subtasksResponse?.data ?? [];

  const { completedCount, progress } = useMemo(() => {
    const completed = subtasks.filter(
      (subtask: Subtask) => subtask.is_completed
    ).length;

    return {
      completedCount: completed,
      progress:
        subtasks.length > 0
          ? Math.round((completed / subtasks.length) * 100)
          : 0,
    };
  }, [subtasks]);

  const handleToggle = (subtask: Subtask) => {
    toggleMutation.mutate({
      subtaskId: subtask.id,
      taskId,
      projectId,
      organizationId,
    });
  };

  const hasSubtasks = subtasks.length > 0;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ListChecks size={18} />
                Subtasks
              </CardTitle>

              <CardDescription>
                Break this task into smaller steps.
              </CardDescription>
            </div>

            <Button
              size="sm"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus size={16} />
              Add Subtask
            </Button>
          </div>

          <div className="flex justify-end">
            <Badge variant="info">
              {completedCount}/{subtasks.length} Completed
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {!isLoading && !isError && hasSubtasks && (
            <ProgressBar
              value={progress}
              showLabel
              size="md"
            />
          )}

          <QueryState
            isLoading={isLoading}
            isError={isError}
            isEmpty={!isLoading && !isError && !hasSubtasks}
            loadingMessage="Loading subtasks..."
            errorMessage="Unable to load subtasks."
            emptyMessage="No subtasks added yet. Create your first subtask."
            onRetry={() => void refetch()}
          />

          {!isLoading && !isError && hasSubtasks && (
            <div className="space-y-3">
              {subtasks.map((subtask: Subtask) => (
                    <SubtaskItem
                        key={subtask.id}
                        subtask={subtask}
                        onToggle={handleToggle}
                        isPending={toggleMutation.isPending}
                        taskId={taskId}
                        projectId={projectId}
                        organizationId={organizationId}
                    />
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      <CreateSubtaskDialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        taskId={taskId}
        projectId={projectId}
        organizationId={organizationId}
      />
    </>
  );
}
