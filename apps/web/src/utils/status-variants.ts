export type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info";

export function getTaskStatusVariant(
  status: string
): BadgeVariant {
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
}

export function getPriorityVariant(
  priority: string
): BadgeVariant {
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
}
