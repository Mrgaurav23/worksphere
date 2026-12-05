"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Plus,
  Search,
  CalendarDays,
  ArrowUpRight,
  RefreshCw,
  Trash2
} from "lucide-react";

import { useAppSelector } from "@/redux/hooks";
import { useProjects } from "@/features/projects/hooks/use-projects";


import type { Project, ProjectStatus } from "@/services/projects/project.service";

import CreateProjectDialog from "@/features/projects/components/create-project-dialog";
import EditProjectDialog from "@/features/projects/components/edit-project-dialog";
import DeleteProjectDialog from "@/features/projects/components/delete-project-dialog";

import {
  Card,
  CardContent,
} from "@/components/layout/card";

import StatCard from "@/components/layout/stat-card";
import Badge from "@/components/layout/badge";
import Button from "@/components/ui/button";

type StatusFilter = "ALL" | ProjectStatus;

const statusOptions: { label: string; value: StatusFilter }[] = [
  { label: "All Statuses", value: "ALL" },
  { label: "Planning", value: "PLANNING" },
  { label: "Active", value: "ACTIVE" },
  { label: "On Hold", value: "ON_HOLD" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function getStatusVariant(
  status: ProjectStatus
): "default" | "success" | "warning" | "danger" | "info" {
  switch (status) {
    case "ACTIVE":
      return "info";
    case "COMPLETED":
      return "success";
    case "ON_HOLD":
      return "warning";
    case "CANCELLED":
      return "danger";
    default:
      return "default";
  }
}

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}

export default function ProjectsPage() {
  const organizationId = useAppSelector(
    (state) => state.organization.activeOrganizationId
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useProjects(organizationId);

  const [search, setSearch] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const projects = data?.data ?? [];

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        (project.description ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: projects.length,
      active: projects.filter((p) => p.status === "ACTIVE").length,
      completed: projects.filter((p) => p.status === "COMPLETED").length,
      onHold: projects.filter((p) => p.status === "ON_HOLD").length,
    }),
    [projects]
  );

  if (!organizationId) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <FolderKanban size={40} className="mb-4 text-[#64748B]" />
        <h2 className="text-lg font-semibold text-[#F8FAFC]">
          No organization selected
        </h2>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Select an organization to view its projects.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#F8FAFC]">
            Projects
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Manage and track all projects in your organization.
          </p>
        </div>

        <Button
          onClick={() => setIsCreateDialogOpen(true)}
        >
          <Plus size={17} />
          Create Project
        </Button>
      </div>

        <CreateProjectDialog
            open={isCreateDialogOpen}
            onClose={() => setIsCreateDialogOpen(false)}
            organizationId={organizationId}
        />

        {editingProject && (
          <EditProjectDialog
            open={Boolean(editingProject)}
            project={editingProject}
            onClose={() => setEditingProject(null)}
          />
        )}

        {deletingProject && (
          <DeleteProjectDialog
            open={Boolean(deletingProject)}
            project={deletingProject}
            onClose={() => setDeletingProject(null)}
          />
        )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Projects"
          value={stats.total}
          icon={<FolderKanban size={20} />}
          description="Across this organization"
        />
        <StatCard
          title="Active Projects"
          value={stats.active}
          icon={<ArrowUpRight size={20} />}
          description="Currently in progress"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={<FolderKanban size={20} />}
          description="Successfully completed"
        />
        <StatCard
          title="On Hold"
          value={stats.onHold}
          icon={<CalendarDays size={20} />}
          description="Temporarily paused"
        />
      </div>

      {/* Projects Table */}
      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-semibold text-[#F8FAFC]">
                All Projects
              </h2>
              <p className="mt-1 text-sm text-[#94A3B8]">
                {filteredProjects.length} projects found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects..."
                  className="h-10 w-full rounded-lg border border-[#334155] bg-[#0B1120] pl-10 pr-3 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#0D8BFF] sm:w-60"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StatusFilter)
                }
                className="h-10 rounded-lg border border-[#334155] bg-[#0B1120] px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#0D8BFF]"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex min-h-52 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#334155] border-t-[#0D8BFF]" />
            </div>
          ) : isError ? (
            <div className="flex min-h-52 flex-col items-center justify-center text-center">
              <p className="text-sm text-[#EF4444]">
                {error instanceof Error
                  ? error.message
                  : "Failed to load projects."}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => void refetch()}
              >
                <RefreshCw size={15} />
                Retry
              </Button>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="flex min-h-52 flex-col items-center justify-center text-center">
              <FolderKanban size={36} className="mb-3 text-[#64748B]" />
              <h3 className="font-semibold text-[#F8FAFC]">
                {projects.length === 0
                  ? "No projects yet"
                  : "No matching projects"}
              </h3>
              <p className="mt-2 text-sm text-[#94A3B8]">
                {projects.length === 0
                  ? "Create your first project to get started."
                  : "Try changing your search or status filter."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-b border-[#334155] text-xs uppercase tracking-wide text-[#64748B]">
                    <th className="px-4 py-3 font-medium">Project</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Start Date</th>
                    <th className="px-4 py-3 font-medium">Due Date</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProjects.map((project: Project) => (
                    <tr
                      key={project.id}
                      className="border-b border-[#334155]/70 transition-colors hover:bg-[#1E293B]/40"
                    >
                      <td className="px-4 py-4">
                        <div className="font-medium text-[#F8FAFC]">
                          {project.name}
                        </div>
                        <p className="mt-1 max-w-xs truncate text-xs text-[#94A3B8]">
                          {project.description || "No description"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <Badge variant={getStatusVariant(project.status)}>
                          {project.status.replaceAll("_", " ")}
                        </Badge>
                      </td>

                      <td className="px-4 py-4 text-sm text-[#94A3B8]">
                        {formatDate(project.start_date)}
                      </td>

                      <td className="px-4 py-4 text-sm text-[#94A3B8]">
                        {formatDate(project.due_date)}
                      </td>

                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/dashboard/projects/${project.id}`}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[#0D8BFF] transition-colors hover:bg-[#0D8BFF]/10"
                        >
                          View
                          <ArrowUpRight size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEditingProject(project)}
                          className="rounded-lg px-3 py-2 text-sm font-medium text-[#94A3B8] hover:bg-[#334155] hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProject(project)}
                          aria-label={`Delete ${project.name}`}
                          className="rounded-lg p-2 text-[#EF4444] transition-colors hover:bg-[#EF4444]/10"
                        >
                          <Trash2 size={16} />
                        </button>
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
