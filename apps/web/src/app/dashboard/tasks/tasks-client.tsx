"use client";

import { useAppSelector } from "@/redux/hooks";

import { useProjects } from "@/features/projects/hooks/use-projects";
import { useOrganizationTasks } from "@/features/tasks/hooks/use-tasks";
import type { Task } from "@/services/tasks/task.service";
import SearchInput from "@/components/layout/search-input";
import { useState } from "react";
import { useRouter } from "next/navigation";
import StatCard from "@/components/layout/stat-card";
import PageHeader from "@/components/layout/page-header";

import DataTable, {
  type DataTableColumn,
} from "@/components/layout/data-table";
import Button from "@/components/ui/button";
import { Eye, Plus , Trash2} from "lucide-react";

import CreateTaskDialog from "@/features/tasks/components/create-task-dialog";
import EditTaskDialog from "@/features/tasks/components/edit-task-dialog";
import DeleteTaskDialog from "@/features/tasks/components/delete-task-dialog";

import{
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/layout/card";

import Badge from "@/components/layout/badge";
import {
  getPriorityVariant,
  getTaskStatusVariant,
} from "@/utils/status-variants";

import {
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

export default function TasksClient() {
  const organizationId = useAppSelector(
    (state) => state.organization.activeOrganizationId
  );

  const {
    data: projectsData,
    isLoading: projectsLoading,
    isError: projectsError,
    refetch: refetchProjects,
  } = useProjects(organizationId);

  const projects = projectsData?.data ?? [];
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const router = useRouter();

  const {
    data: allTasks,
    isLoading: tasksLoading,
    isError: tasksError,
  } = useOrganizationTasks(projects, organizationId);

  
  const totalTasks = allTasks.length;


  const completedTasks = allTasks.filter(
    (task: Task) => task.status === "COMPLETED"
  ).length;

  const inProgressTasks = allTasks.filter(
    (task: Task) => task.status === "IN_PROGRESS"
  ).length;

  const overdueTasks = allTasks.filter((task: Task) => {
    if (
      !task.due_date ||
      task.status === "COMPLETED" ||
      task.status === "CANCELLED"
    ) {
      return false;
    }

    const dueDate = new Date(
      `${task.due_date.slice(0, 10)}T00:00:00`
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return dueDate < today;
  }).length;

  // Search filtering
  const filteredTasks = allTasks.filter((task: Task) =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Reusable DataTable columns
  const taskColumns: DataTableColumn<Task>[] = [
    {
      key: "title",
      header: "Task",
      render: (task) => task.title,
    },
    {
      key: "actions",
      header: "Actions",
      render: (task) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/dashboard/tasks/${task.id}`)}
          >
            <Eye size={15} />
            View
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditingTask(task)}
          >
            Edit
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeletingTask(task)}
          >
            <Trash2 size={15} />
            Delete
          </Button>
        </div>
      ),
    },

    {
      key: "priority",
      header: "Priority",
      render: (task) => (
        <Badge variant={getPriorityVariant(task.priority)}>
          {task.priority}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (task) => (
        <Badge variant={getTaskStatusVariant(task.status)}>
          {task.status.replace("_", " ")}
        </Badge>
      ),
    },
    {
      key: "due_date",
      header: "Due Date",
      render: (task) =>
        task.due_date
          ? new Date(task.due_date).toLocaleDateString()
          : "—",
    },
  ];


  if (!organizationId) {
    return (
      <div className="py-12 text-center text-sm text-[#94A3B8]">
        Please select an organization.
      </div>
    );
  }

  if (projectsLoading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#334155] border-t-[#0D8BFF]" />
      </div>
    );
  }

  if (projectsError) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center gap-3">
        <p className="text-sm text-[#EF4444]">
          Unable to load projects.
        </p>

        <button
          type="button"
          onClick={() => void refetchProjects()}
          className="rounded-lg bg-[#0D8BFF] px-4 py-2 text-sm font-medium text-white hover:bg-[#0057D9]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <CreateTaskDialog
        open={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
      />
      {editingTask && (
        <EditTaskDialog
          open={Boolean(editingTask)}
          task={editingTask}
          onClose={() => setEditingTask(null)}
        />
      )}
      {deletingTask && (
        <DeleteTaskDialog
          open={Boolean(deletingTask)}
          task={deletingTask}
          onClose={() => setDeletingTask(null)}
        />
      )}
      
      {/* Page Header */}
      <PageHeader
        title="Tasks"
        description="Manage and track tasks across your projects."
        action={
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus size={17} />
            Create Task
          </Button>
        }
      />

      {/* Project Count */}
      <p className="text-sm text-[#94A3B8]">
        Projects found: {projects.length}
      </p>

      {/* Task Statistics */}
      {tasksLoading ? (
        <div className="flex min-h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#334155] border-t-[#0D8BFF]" />
        </div>
      ) : tasksError ? (
        <p className="py-6 text-center text-sm text-[#EF4444]">
          Unable to load tasks. Please try again.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tasks"
            value={totalTasks}
            icon={<ListTodo size={20} />}
          />

          <StatCard
            title="Completed"
            value={completedTasks}
            icon={<CheckCircle2 size={20} />}
          />

          <StatCard
            title="In Progress"
            value={inProgressTasks}
            icon={<Clock size={20} />}
          />

          <StatCard
            title="Overdue"
            value={overdueTasks}
            icon={<AlertCircle size={20} />}
          />
        </div>
      )}

      {/* Tasks Search */}
      <Card className="pt-5">
      <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">
              All Tasks
              </h2>

              <p className="mt-1 text-sm text-[#94A3B8]">
              Search tasks across all your projects.
              </p>
          </div>

          <SearchInput
              placeholder="Search tasks..."
              onSearch={setSearchQuery}
              className="sm:max-w-sm"
          />
          </div>
      </CardContent>
      </Card>

      {/* Tasks List will be added next */}
      <Card>
        <CardHeader>
          <CardTitle>All Tasks</CardTitle>
          <CardDescription>
            View and manage tasks across your projects.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <DataTable
            columns={taskColumns}
            data={filteredTasks}
            getRowKey={(task) => task.id}
            emptyMessage="No tasks match your search."
          />
        </CardContent>
      </Card>
    </div>
  );
}
