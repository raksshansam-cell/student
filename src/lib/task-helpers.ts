import type { Task } from "@/lib/tasks";

export const STATUS_LABEL: Record<Task["status"], string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
};

export const PRIORITY_LABEL: Record<Task["priority"], string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export function statusBadgeClass(s: Task["status"]) {
  switch (s) {
    case "completed": return "bg-success/15 text-success border-success/30";
    case "in_progress": return "bg-warning/15 text-warning-foreground border-warning/40";
    case "pending": return "bg-destructive/15 text-destructive border-destructive/30";
  }
}

export function priorityBadgeClass(p: Task["priority"]) {
  switch (p) {
    case "high": return "bg-destructive/15 text-destructive border-destructive/30";
    case "medium": return "bg-warning/15 text-warning-foreground border-warning/40";
    case "low": return "bg-info/15 text-info border-info/30";
  }
}

export function isOverdue(t: Task) {
  return !!t.due_date && t.status !== "completed" && new Date(t.due_date) < new Date();
}

export function isUpcoming(t: Task) {
  if (!t.due_date || t.status === "completed") return false;
  const due = new Date(t.due_date).getTime();
  const now = Date.now();
  return due >= now && due - now <= 7 * 24 * 60 * 60 * 1000;
}

export function formatDueDate(iso: string | null) {
  if (!iso) return "No due date";
  const d = new Date(iso);
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}