"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/layout/card";
import Badge from "@/components/layout/badge";
import StatCard from "@/components/layout/stat-card";
import ProgressBar from "@/components/layout/progress";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import Button from "@/components/ui/button";
import { useState } from "react";
import { useRouter } from "next/navigation";
import EditProjectDialog from "@/features/projects/components/edit-project-dialog";
import DeleteProjectDialog from "@/features/projects/components/delete-project-dialog";

import {
  CheckCircle2,
  ListTodo,
  Flag,
  ArrowLeft,
  Trash2,
  Pencil,
} from "lucide-react";

import { useAppSelector } from "@/redux/hooks";
import { useProjectDetails } from "@/features/projects/hooks/use-projects";
import { useTasks } from "@/features/tasks/hooks/use-tasks";
import { useMilestones } from "@/features/milestones/hooks/use-milestones";

const getTaskStatusVariant = (status: string) => {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "IN_PROGRESS":
      return "info";
    case "IN_REVIEW":
      return "warning";
    case "CANCELLED":
      return "danger";
    default:
      return "default";
  }
};

const getPriorityVariant = (priority: string) => {
  switch (priority) {
    case "URGENT":
      return "danger";
    case "HIGH":
      return "warning";
    case "MEDIUM":
      return "info";
    default:
      return "default";
  }
};

const getMilestoneStatusVariant = (status: string) => {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "IN_PROGRESS":
      return "info";
    case "BLOCKED":
      return "danger";
    default:
      return "default";
  }
};


interface ProjectDetailsClientProps {
  projectId: string;
}

export default function ProjectDetailsClient({
  projectId,
}: ProjectDetailsClientProps) {
  const organizationId = useAppSelector(
    (state) => state.organization.activeOrganizationId
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjectDetails(projectId, organizationId);

  const router = useRouter();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const tasksQuery = useTasks(projectId, organizationId);
  const milestonesQuery = useMilestones(projectId, organizationId);

  const tasks = tasksQuery.data?.data ?? [];
  const milestones = milestonesQuery.data?.data ?? [];

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  ).length;

  const pendingTasks = tasks.filter(
    (task) =>
      task.status !== "COMPLETED" &&
      task.status !== "CANCELLED"
  ).length;

  const progress =
    totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

  if (!organizationId) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-[#94A3B8]">
          Please select an organization.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#334155] border-t-[#0D8BFF]" />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center text-center">
        <h2 className="text-lg font-semibold text-[#F8FAFC]">
          Unable to load project
        </h2>

        <p className="mt-2 text-sm text-[#94A3B8]">
          {error instanceof Error
            ? error.message
            : "Project not found or access denied."}
        </p>

        <Button onClick={() => void refetch()}>
          Try Again
        </Button>
      </div>
    );
  }

  const project = data.data;

  return (
    
    <div className="space-y-6">
    {/* Breadcrumb Navigation */}
    <Breadcrumbs
      items={[
        {
          label: "Projects",
          href: "/dashboard/projects",
        },
        {
          label: project.name,
        },
      ]}
    />
    <Button
      variant="ghost"
      onClick={() => router.push("/dashboard/projects")}
      className="w-fit"
    >
      <ArrowLeft size={16} />
      Back to Projects
    </Button>
      
      {/* Project Header */}
      <Card className="pt-5">
        <CardContent>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-[#F8FAFC]">
                  {project.name}
                </h1>

                <Badge variant="info">
                  {project.status.replaceAll("_", " ")}
                </Badge>
              </div>

              <p className="max-w-2xl text-sm leading-6 text-[#94A3B8]">
                {project.description || "No project description available."}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(true)}
              >
                <Pencil size={16} />
                Edit Project
              </Button>

              <Button
                variant="danger"
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                <Trash2 size={16} />
                Delete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>


      {/* Project Information */}
      <Card>
        <CardHeader>
          <CardTitle>Project Information</CardTitle>
          <CardDescription>
            Basic details and timeline of this project.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-[#94A3B8]">Status</p>
              <div className="mt-2">
                <Badge variant="info">
                  {project.status.replaceAll("_", " ")}
                </Badge>
              </div>
            </div>

            <div>
              <p className="text-xs text-[#94A3B8]">Start Date</p>
              <p className="mt-2 text-sm text-[#F8FAFC]">
                {project.start_date
                  ? new Date(`${project.start_date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN")
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#94A3B8]">Due Date</p>
              <p className="mt-2 text-sm text-[#F8FAFC]">
                {project.due_date
                  ? new Date(`${project.due_date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN")
                  : "Not set"}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#94A3B8]">Created At</p>
              <p className="mt-2 text-sm text-[#F8FAFC]">
                {new Date(project.created_at).toLocaleDateString("en-IN")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Project Overview */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#F8FAFC]">
            Project Overview
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Quick summary of your project progress.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tasks"
            value={totalTasks}
            icon={<ListTodo size={20} />}
          />

          <StatCard
            title="Completed Tasks"
            value={completedTasks}
            icon={<CheckCircle2 size={20} />}
          />

          <StatCard
            title="Pending Tasks"
            value={pendingTasks}
            icon={<Flag size={20} />}
          />

          <StatCard
            title="Milestones"
            value={milestones.length}
            icon={<Flag size={20} />}
          />
        </div>
      </section>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Progress</CardTitle>
          <CardDescription>
            Based on completed tasks.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ProgressBar
            value={progress}
            max={100}
            showLabel
          />
        </CardContent>
      </Card>

      {/* Milestones Overview */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Project Milestones</CardTitle>
              <CardDescription>
                Track important project deadlines.
              </CardDescription>
            </div>

            <Badge variant="default">
              {milestones.length} Total
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {milestonesQuery.isLoading ? (
            <p className="py-6 text-center text-sm text-[#94A3B8]">
              Loading milestones...
            </p>
          ) : milestonesQuery.isError ? (
            <p className="py-6 text-center text-sm text-[#EF4444]">
              Unable to load milestones.
            </p>
          ) : milestones.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#94A3B8]">
              No milestones created for this project yet.
            </p>
          ) : (
            <div className="space-y-3">
              {milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#334155] bg-[#0B1120] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-medium text-[#F8FAFC]">
                      {milestone.name}
                    </h3>

                    <p className="mt-1 text-xs text-[#94A3B8]">
                      Due:{" "}
                      {milestone.due_date
                        ? new Date(`${milestone.due_date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN")
                        : "Not set"}
                    </p>
                  </div>

                  <Badge variant={getMilestoneStatusVariant(milestone.status)}>
                    {milestone.status.replaceAll("_", " ")}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tasks Overview */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Project Tasks</CardTitle>
              <CardDescription>
                Tasks associated with this project.
              </CardDescription>
            </div>

            <Badge variant="default">
              {tasks.length} Total
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {tasksQuery.isLoading ? (
            <p className="py-6 text-center text-sm text-[#94A3B8]">
              Loading tasks...
            </p>
          ) : tasksQuery.isError ? (
            <p className="py-6 text-center text-sm text-[#EF4444]">
              Unable to load tasks.
            </p>
          ) : tasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#94A3B8]">
              No tasks created for this project yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="border-b border-[#334155] text-xs uppercase text-[#64748B]">
                    <th className="px-3 py-3">Task</th>
                    <th className="px-3 py-3">Priority</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {tasks.map((task) => (
                    <tr
                      key={task.id}
                      className="border-b border-[#334155]/70"
                    >
                      <td className="px-3 py-4 text-sm font-medium text-[#F8FAFC]">
                        {task.title}
                      </td>

                      <td className="px-3 py-4">
                        <Badge variant={getPriorityVariant(task.priority)}>
                          {task.priority}
                        </Badge>
                      </td>

                      <td className="px-3 py-4">
                        <Badge variant={getTaskStatusVariant(task.status)}>
                          {task.status.replaceAll("_", " ")}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
