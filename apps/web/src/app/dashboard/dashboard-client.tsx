"use client";

import Link from "next/link";
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Target,
  CalendarDays,
  Clock3,
  ArrowUpRight,
} from "lucide-react";

import { useAppSelector } from "@/redux/hooks";
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";

import StatCard from "@/components/layout/stat-card";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/layout/card";
import Badge from "@/components/layout/badge";
import ProgressBar from "@/components/layout/progress";

function formatDate(date: string | null) {
  if (!date) return "No due date";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

function getStatusVariant(status: string) {
  switch (status) {
    case "COMPLETED":
      return "success";
    case "IN_PROGRESS":
    case "ACTIVE":
      return "info";
    case "BLOCKED":
    case "ON_HOLD":
      return "danger";
    case "IN_REVIEW":
      return "warning";
    default:
      return "default";
  }
}

export default function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);

  const { activeOrganizationId, organizations } = useAppSelector(
    (state) => state.organization
  );

  const activeOrganization = organizations.find(
    (organization) => organization.id === activeOrganizationId
  );

  const {
    projects,
    tasks,
    milestones,
    isLoading,
    isError,
  } = useDashboardData(activeOrganizationId);

  const activeProjects = projects.filter(
    (project) => project.status === "ACTIVE"
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "COMPLETED"
  );

  const myTasks = tasks.filter(
    (task) => task.assigned_to === user?.id
  );

  const upcomingMilestones = milestones
    .filter((milestone) => {
      if (!milestone.due_date || milestone.status === "COMPLETED") {
        return false;
      }

      const dueDate = new Date(
        `${milestone.due_date.slice(0, 10)}T00:00:00`
      );

      return dueDate.getTime() >= new Date().setHours(0, 0, 0, 0);
    })
    .sort(
      (a, b) =>
        new Date(a.due_date!).getTime() -
        new Date(b.due_date!).getTime()
    )
    .slice(0, 5);

  const getProjectProgress = (projectId: string) => {
    const projectTasks = tasks.filter(
      (task) => task.project_id === projectId
    );

    if (projectTasks.length === 0) return 0;

    const completed = projectTasks.filter(
      (task) => task.status === "COMPLETED"
    ).length;

    return Math.round((completed / projectTasks.length) * 100);
  };

  if (!activeOrganizationId) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <FolderKanban size={44} className="text-[#0D8BFF]" />
        <h2 className="mt-4 text-xl font-semibold text-[#F8FAFC]">
          Welcome to WorkSphere
        </h2>
        <p className="mt-2 max-w-md text-sm text-[#94A3B8]">
          Create or select an organization to start managing your projects
          and tasks.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-[#1E293B]" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-xl bg-[#151D2B]"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl bg-[#151D2B]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/5 p-6">
        <h2 className="font-semibold text-[#F8FAFC]">
          Unable to load dashboard
        </h2>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Something went wrong while fetching organization data. Please
          refresh the page and try again.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
          Welcome back, {user?.name?.split(" ")[0] ?? "there"}!
        </h1>

        <p className="mt-2 text-sm text-[#94A3B8]">
          Here's what's happening in {activeOrganization?.name ?? "your workspace"}.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={projects.length}
          icon={<FolderKanban size={20} />}
          description="Projects in your organization"
        />

        <StatCard
          title="Active Projects"
          value={activeProjects.length}
          icon={<Target size={20} />}
          description="Currently active projects"
        />

        <StatCard
          title="Total Tasks"
          value={tasks.length}
          icon={<ListTodo size={20} />}
          description="Tasks across all projects"
        />

        <StatCard
          title="Completed Tasks"
          value={completedTasks.length}
          icon={<CheckCircle2 size={20} />}
          description={
            tasks.length > 0
              ? `${Math.round((completedTasks.length / tasks.length) * 100)}% completion rate`
              : "No tasks created yet"
          }
        />
      </div>

      {/* Projects and My Tasks */}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Projects Overview</CardTitle>
              <CardDescription className="mt-1">
                Progress of your recent projects
              </CardDescription>
            </div>

            <Link
              href="/dashboard/projects"
              className="flex items-center gap-1 text-sm text-[#60A5FA] hover:text-[#0D8BFF]"
            >
              View all <ArrowUpRight size={15} />
            </Link>
          </CardHeader>

          <CardContent className="space-y-5">
            {projects.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#94A3B8]">
                No projects created yet.
              </p>
            ) : (
              projects.slice(0, 5).map((project) => {
                const progress = getProjectProgress(project.id);

                return (
                  <div key={project.id} className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F8FAFC]">
                          {project.name}
                        </p>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          {project.due_date
                            ? `Due ${formatDate(project.due_date)}`
                            : "No deadline"}
                        </p>
                      </div>

                      <Badge variant={getStatusVariant(project.status)}>
                        {project.status.replaceAll("_", " ")}
                      </Badge>
                    </div>

                    <ProgressBar value={progress} max={100} showLabel />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>My Tasks</CardTitle>
              <CardDescription className="mt-1">
                Tasks assigned to you
              </CardDescription>
            </div>

            <Link
              href="/dashboard/tasks"
              className="flex items-center gap-1 text-sm text-[#60A5FA] hover:text-[#0D8BFF]"
            >
              View all <ArrowUpRight size={15} />
            </Link>
          </CardHeader>

          <CardContent className="space-y-4">
            {myTasks.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#94A3B8]">
                No tasks assigned to you yet.
              </p>
            ) : (
              myTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 border-b border-[#334155] pb-3 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F8FAFC]">
                      {task.title}
                    </p>

                    <p className="mt-1 text-xs text-[#94A3B8]">
                      Due: {formatDate(task.due_date)}
                    </p>
                  </div>

                  <Badge variant={getStatusVariant(task.status)}>
                    {task.status.replaceAll("_", " ")}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Milestones */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Upcoming Milestones</CardTitle>
            <CardDescription className="mt-1">
              Important upcoming project deadlines
            </CardDescription>
          </div>

          <CalendarDays size={20} className="text-[#0D8BFF]" />
        </CardHeader>

        <CardContent>
          {upcomingMilestones.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#94A3B8]">
              No upcoming milestones.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingMilestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="rounded-lg border border-[#334155] bg-[#0B1120]/50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium text-[#F8FAFC]">
                      {milestone.name}
                    </h3>

                    <Badge variant={getStatusVariant(milestone.status)}>
                      {milestone.status.replaceAll("_", " ")}
                    </Badge>
                  </div>

                  <p className="mt-3 flex items-center gap-2 text-xs text-[#94A3B8]">
                    <Clock3 size={14} />
                    {formatDate(milestone.due_date)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}