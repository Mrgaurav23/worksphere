"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Flag,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2
} from "lucide-react";

import { useAppSelector } from "@/redux/hooks";

import { useProjects } from "@/features/projects/hooks/use-projects";
import { useMilestones } from "@/features/milestones/hooks/use-milestones";

import CreateMilestoneDialog from "@/features/milestones/components/create-milestone-dialog";
import EditMilestoneDialog from "@/features/milestones/components/edit-milestone-dialog";
import DeleteMilestoneDialog from "@/features/milestones/components/delete-milestone-dialog";

import type {
  Milestone,
  MilestoneStatus,
} from "@/services/milestones/milestone.service";

import PageHeader from "@/components/layout/page-header";
import {
  Card,
  CardContent,
} from "@/components/layout/card";

import StatCard from "@/components/layout/stat-card";
import Badge from "@/components/layout/badge";
import DataTable, {
  type DataTableColumn,
} from "@/components/layout/data-table";

import Button from "@/components/ui/button";
import Select from "@/components/ui/select";
import FormField from "@/components/ui/form-field";
import QueryState from "@/components/shared/query-state";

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

function getStatusVariant(
  status: MilestoneStatus
): "default" | "success" | "warning" | "danger" | "info" {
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
}

export default function MilestonesClient() {
  const organizationId = useAppSelector(
    (state) => state.organization.activeOrganizationId
  );

  const activeOrganization = useAppSelector((state) =>
    state.organization.organizations.find(
      (organization) => organization.id === organizationId
    )
  );

  const canManageMilestones = [
    "OWNER",
    "ORG_ADMIN",
    "PROJECT_MANAGER",
  ].includes(activeOrganization?.role ?? "");

  const {
    data: projectsData,
    isLoading: isProjectsLoading,
    isError: isProjectsError,
    error: projectsError,
    refetch: refetchProjects,
  } = useProjects(organizationId);

  const projects = projectsData?.data ?? [];

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [milestoneToDelete, setMilestoneToDelete] = useState<Milestone | null>(null);

  const activeProjectId =
    projects.find((project) => project.id === selectedProjectId)?.id ??
    projects[0]?.id ??
    "";

  const {
    data: milestonesData,
    isLoading: isMilestonesLoading,
    isError: isMilestonesError,
    error: milestonesError,
    refetch: refetchMilestones,
  } = useMilestones(activeProjectId || null, organizationId);

  const milestones = milestonesData?.data ?? [];

  const stats = useMemo(
    () => ({
      total: milestones.length,

      completed: milestones.filter(
        (milestone) => milestone.status === "COMPLETED"
      ).length,

      inProgress: milestones.filter(
        (milestone) => milestone.status === "IN_PROGRESS"
      ).length,

      blocked: milestones.filter(
        (milestone) => milestone.status === "BLOCKED"
      ).length,
    }),
    [milestones]
  );

  const progress = stats.total
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;

  const columns = useMemo<DataTableColumn<Milestone>[]>(
    () => [
      {
        key: "name",
        header: "Milestone",
        render: (milestone) => (
          <div>
            <p className="font-medium text-[#F8FAFC]">
              {milestone.name}
            </p>

            <p className="mt-1 max-w-sm truncate text-xs text-[#94A3B8]">
              {milestone.description || "No description"}
            </p>
          </div>
        ),
      },
      {
        key: "status",
        header: "Status",
        render: (milestone) => (
          <Badge variant={getStatusVariant(milestone.status)}>
            {milestone.status.replaceAll("_", " ")}
          </Badge>
        ),
      },
      {
        key: "dueDate",
        header: "Due Date",
        render: (milestone) => (
          <span className="inline-flex items-center gap-2 text-[#94A3B8]">
            <CalendarDays size={14} />
            {formatDate(milestone.due_date)}
          </span>
        ),
      },
      {
        key: "createdAt",
        header: "Created",
        render: (milestone) => formatDate(milestone.created_at),
      },
      ...(canManageMilestones
    ? [
        {
            key: "actions",
            header: "Actions",
            render: (milestone: Milestone) => (
            <div className="flex items-center gap-2">
                <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSelectedMilestone(milestone)}
                >
                <Pencil size={15} />
                Edit
                </Button>

                <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setMilestoneToDelete(milestone)}
                >
                <Trash2 size={15} />
                Delete
                </Button>
            </div>
            ),
        },
        ]
    : []),
    ],[canManageMilestones]);

  if (!organizationId) {
    return (
      <Card>
        <CardContent className="p-5">
          <QueryState
            isEmpty
            emptyMessage="Select an organization to view its milestones."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Milestones"
        description="Track important project goals, progress and deadlines."
        action={
          canManageMilestones && activeProjectId ? (
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus size={17} />
              Create Milestone
            </Button>
          ) : undefined
        }
      />

      {canManageMilestones && activeProjectId && (
        <CreateMilestoneDialog
          open={isCreateDialogOpen}
          onClose={() => setIsCreateDialogOpen(false)}
          projectId={activeProjectId}
          organizationId={organizationId}
        />
      )}

      {canManageMilestones && selectedMilestone && (
        <EditMilestoneDialog
          open={true}
          onClose={() => setSelectedMilestone(null)}
          milestone={selectedMilestone}
        />
      )}

      {canManageMilestones && milestoneToDelete && (
        <DeleteMilestoneDialog
            open={true}
            onClose={() => setMilestoneToDelete(null)}
            milestone={milestoneToDelete}
        />
       )}

      <Card>
        <CardContent className="p-5">
          {isProjectsLoading ? (
            <QueryState
              isLoading
              loadingMessage="Loading projects..."
            />
          ) : isProjectsError ? (
            <QueryState
              isError
              errorMessage={
                projectsError instanceof Error
                  ? projectsError.message
                  : "Failed to load projects."
              }
              onRetry={() => {
                void refetchProjects();
              }}
            />
          ) : projects.length === 0 ? (
            <QueryState
              isEmpty
              emptyMessage="No projects found. Create a project first."
            />
          ) : (
            <FormField
              label="Select Project"
              htmlFor="milestone-project"
            >
              <Select
                id="milestone-project"
                value={activeProjectId}
                onChange={(event) =>
                  setSelectedProjectId(event.target.value)
                }
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </Select>
            </FormField>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Milestones"
          value={stats.total}
          icon={<Flag size={20} />}
          description="In selected project"
        />

        <StatCard
          title="Completed"
          value={stats.completed}
          icon={<CheckCircle2 size={20} />}
          description={`${progress}% completion`}
        />

        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon={<Clock3 size={20} />}
          description="Currently underway"
        />

        <StatCard
          title="Blocked"
          value={stats.blocked}
          icon={<AlertTriangle size={20} />}
          description="Need attention"
        />
      </div>

      <Card>
        <CardContent className="space-y-5 p-5">
          <PageHeader
            title="Project Milestones"
            description={`${milestones.length} milestones found`}
          />

          {isProjectsLoading ? (
            <QueryState
              isLoading
              loadingMessage="Loading project milestones..."
            />
          ) : isProjectsError ? (
            <QueryState
              isError
              errorMessage="Unable to load projects."
              onRetry={() => {
                void refetchProjects();
              }}
            />
          ) : !activeProjectId ? (
            <QueryState
              isEmpty
              emptyMessage="Create a project to start managing milestones."
            />
          ) : (
            <QueryState
              isLoading={isMilestonesLoading}
              isError={isMilestonesError}
              isEmpty={
                !isMilestonesLoading &&
                !isMilestonesError &&
                milestones.length === 0
              }
              loadingMessage="Loading milestones..."
              errorMessage={
                milestonesError instanceof Error
                  ? milestonesError.message
                  : "Failed to load milestones."
              }
              emptyMessage="No milestones found for this project."
              onRetry={() => {
                void refetchMilestones();
              }}
            />
          )}

          {!isProjectsLoading &&
            !isProjectsError &&
            activeProjectId &&
            !isMilestonesLoading &&
            !isMilestonesError &&
            milestones.length > 0 && (
              <DataTable
                columns={columns}
                data={milestones}
                getRowKey={(milestone) => milestone.id}
              />
            )}
        </CardContent>
      </Card>
    </div>
  );
}
