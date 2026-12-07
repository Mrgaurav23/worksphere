"use client";

import { useMemo,useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  FolderKanban,
  Flag,
  UserRound,
  Clock3,
  ArrowLeft,
} from "lucide-react";

import { useAppSelector } from "@/redux/hooks";
import { useProjects } from "@/features/projects/hooks/use-projects";
import {
  useOrganizationTasks,
  useTaskDetails,
} from "@/features/tasks/hooks/use-tasks";

import type { Task } from "@/services/tasks/task.service";

import Breadcrumbs from "@/components/layout/breadcrumbs";
import PageHeader from "@/components/layout/page-header";
import ProgressBar from "@/components/layout/progress";
import Badge from "@/components/layout/badge";
import Button from "@/components/ui/button";

import SubtaskList from "@/features/subtasks/components/subtask-list";
import CommentList from "@/features/comments/components/comment-list";

import type { TaskAttachment } from "@/services/attachments/attachment.service";

import AttachmentUpload from "@/features/attachments/components/attachment-upload";
import AttachmentList from "@/features/attachments/components/attachment-list";
import DeleteAttachmentDialog from "@/features/attachments/components/delete-attachment-dialog";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/layout/card";

import {
  getPriorityVariant,
  getTaskStatusVariant,
} from "@/utils/status-variants";

interface TaskDetailsClientProps {
  taskId: string;
}

const statusProgress: Record<string, number> = {
  TODO: 0,
  IN_PROGRESS: 50,
  IN_REVIEW: 75,
  COMPLETED: 100,
  CANCELLED: 0,
};

export default function TaskDetailsClient({
  taskId,
}: TaskDetailsClientProps) {
  const router = useRouter();

  const organizationId = useAppSelector(
    (state) => state.organization.activeOrganizationId
  );

  const currentUserId = useAppSelector(
    (state) => state.auth.user?.id ?? ""
  );

  const activeOrganization = useAppSelector((state) =>
    state.organization.organizations.find(
      (org) => org.id === state.organization.activeOrganizationId
    )
  );

  const canManageAttachments = [
    "OWNER",
    "ORG_ADMIN",
    "PROJECT_MANAGER",
  ].includes(activeOrganization?.role ?? "");

  // Fetch organization projects
  const {
    data: projectsData,
    isLoading: projectsLoading,
    isError: projectsError,
  } = useProjects(organizationId);

  const projects = projectsData?.data ?? [];

  const [selectedAttachment, setSelectedAttachment] =
    useState<TaskAttachment | null>(null);

  const [isDeleteAttachmentOpen, setIsDeleteAttachmentOpen] =
    useState(false);

  const handleDeleteAttachment = (attachment: TaskAttachment) => {
    setSelectedAttachment(attachment);
    setIsDeleteAttachmentOpen(true);
  };

  const handleCloseDeleteAttachment = () => {
    setIsDeleteAttachmentOpen(false);
    setSelectedAttachment(null);
  };

  // Fetch tasks across organization projects
  const {
    data: allTasks,
    isLoading: tasksLoading,
    isError: tasksError,
  } = useOrganizationTasks(projects, organizationId);

  // Find selected task to get its project ID
  const selectedTask = useMemo(
    () => allTasks.find((task: Task) => task.id === taskId),
    [allTasks, taskId]
  );

  const projectId = selectedTask?.project_id ?? null;

  // Fetch complete task details
  const {
    data: taskResponse,
    isLoading: detailsLoading,
    isError: detailsError,
    refetch,
  } = useTaskDetails(taskId, projectId, organizationId);

  const task = taskResponse?.data;

  const project = projects.find(
    (item) => item.id === (task?.project_id ?? projectId)
  );

  const progress = task
    ? statusProgress[task.status] ?? 0
    : 0;

  if (!organizationId) {
    return (
      <div className="py-12 text-center text-sm text-[#94A3B8]">
        Please select an organization.
      </div>
    );
  }

  if (projectsLoading || tasksLoading || detailsLoading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#334155] border-t-[#0D8BFF]" />
      </div>
    );
  }

  if (projectsError || tasksError || detailsError) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center gap-4">
        <p className="text-sm text-[#EF4444]">
          Unable to load task details.
        </p>

        <Button onClick={() => void refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center gap-4">
        <p className="text-sm text-[#94A3B8]">
          Task not found in this organization.
        </p>

        <Button onClick={() => router.push("/dashboard/tasks")}>
          <ArrowLeft size={16} />
          Back to Tasks
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          {
            label: "Tasks",
            href: "/dashboard/tasks",
          },
          {
            label: task.title,
          },
        ]}
      />

      <PageHeader
        title={task.title}
        description="View task information and track its progress."
        action={
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/tasks")}
          >
            <ArrowLeft size={16} />
            Back to Tasks
          </Button>
        }
      />

      {/* Task Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Task Overview</CardTitle>
          <CardDescription>
            Basic information about this task.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div>
            <p className="mb-2 text-sm text-[#94A3B8]">
              Description
            </p>

            <p className="whitespace-pre-wrap text-sm text-[#F8FAFC]">
              {task.description || "No description provided."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm text-[#94A3B8]">
                <Flag size={16} />
                Priority
              </p>

              <Badge variant={getPriorityVariant(task.priority)}>
                {task.priority}
              </Badge>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-2 text-sm text-[#94A3B8]">
                <Clock3 size={16} />
                Status
              </p>

              <Badge variant={getTaskStatusVariant(task.status)}>
                {task.status.replace("_", " ")}
              </Badge>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-2 text-sm text-[#94A3B8]">
                <FolderKanban size={16} />
                Project
              </p>

              <p className="text-sm font-medium text-[#F8FAFC]">
                {project?.name ?? "Project unavailable"}
              </p>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-2 text-sm text-[#94A3B8]">
                <UserRound size={16} />
                Assigned To
              </p>

              <p className="text-sm font-medium text-[#F8FAFC]">
                {task.assigned_to ?? "Unassigned"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Task Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Task Progress</CardTitle>
          <CardDescription>
            Progress calculated from the current task status.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ProgressBar
            value={progress}
            showLabel
            size="lg"
          />
        </CardContent>
      </Card>

      {/* Subtasks */}
      <SubtaskList
        taskId={task.id}
        projectId={task.project_id}
        organizationId={organizationId}
      />

      {/* Attachments */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Attachments</CardTitle>
          <CardDescription>
            Upload documents and files related to this task.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <AttachmentUpload
            taskId={task.id}
            projectId={task.project_id}
            organizationId={organizationId}
          />
        </CardContent>
      </Card>

      <AttachmentList
        taskId={task.id}
        projectId={task.project_id}
        organizationId={organizationId}
        currentUserId={currentUserId}
        canManageAttachments={canManageAttachments}
        onDelete={handleDeleteAttachment}
      />

      {selectedAttachment && (
        <DeleteAttachmentDialog
          open={isDeleteAttachmentOpen}
          onClose={handleCloseDeleteAttachment}
          attachment={selectedAttachment}
          taskId={task.id}
          projectId={task.project_id}
          organizationId={organizationId}
        />
      )}

      {/* Comments */}
      <CommentList
        taskId={task.id}
        projectId={task.project_id}
        organizationId={organizationId}
        currentUserId={currentUserId}
        onEdit={(comment) => {
          console.log("Edit comment:", comment);
        }}
        onDelete={(comment) => {
          console.log("Delete comment:", comment);
        }}
      />

      {/* Task Dates */}
      <Card>
        <CardHeader>
          <CardTitle>Task Timeline</CardTitle>
          <CardDescription>
            Important task dates and timestamps.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm text-[#94A3B8]">
                <CalendarDays size={16} />
                Start Date
              </p>

              <p className="text-sm text-[#F8FAFC]">
                {task.start_date
                  ? new Date(task.start_date).toLocaleDateString()
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-2 text-sm text-[#94A3B8]">
                <CalendarDays size={16} />
                Due Date
              </p>

              <p className="text-sm text-[#F8FAFC]">
                {task.due_date
                  ? new Date(task.due_date).toLocaleDateString()
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#94A3B8]">
                Created At
              </p>

              <p className="text-sm text-[#F8FAFC]">
                {new Date(task.created_at).toLocaleString()}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-[#94A3B8]">
                Last Updated
              </p>

              <p className="text-sm text-[#F8FAFC]">
                {new Date(task.updated_at).toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
