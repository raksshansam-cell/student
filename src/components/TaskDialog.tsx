import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { z } from "zod";
import type { Task, TaskInput } from "@/lib/tasks";
import { Loader2 } from "lucide-react";

const schema = z.object({
  title: z.string().trim().min(1, "Title required").max(200),
  description: z.string().max(2000).optional(),
  subject: z.string().trim().max(80).optional(),
  priority: z.enum(["low", "medium", "high"]),
  status: z.enum(["pending", "in_progress", "completed"]),
  due_date: z.string().nullable(),
});

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Task | null;
  onSubmit: (data: TaskInput) => Promise<void>;
};

export function TaskDialog({ open, onOpenChange, initial, onSubmit }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<TaskInput>({
    title: "",
    description: "",
    subject: "",
    priority: "medium",
    status: "pending",
    due_date: null,
  });

  useEffect(() => {
    if (open) {
      setForm({
        title: initial?.title ?? "",
        description: initial?.description ?? "",
        subject: initial?.subject ?? "",
        priority: initial?.priority ?? "medium",
        status: initial?.status ?? "pending",
        due_date: initial?.due_date ? initial.due_date.slice(0, 16) : null,
      });
    }
  }, [open, initial]);

  async function handleSave() {
    const parsed = schema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setSubmitting(true);
    try {
      await onSubmit({
        ...parsed.data,
        description: parsed.data.description ?? "",
        subject: parsed.data.subject ?? "",
        due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
      });
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to save task");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">{initial ? "Edit task" : "New task"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Calculus problem set" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Subject</Label>
              <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Math, History…" />
            </div>
            <div className="space-y-1.5">
              <Label>Due date</Label>
              <Input
                type="datetime-local"
                value={form.due_date ?? ""}
                onChange={(e) => setForm({ ...form, due_date: e.target.value || null })}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as TaskInput["priority"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as TaskInput["status"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} disabled={submitting} className="gradient-violet border-0 text-white hover:opacity-90">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save task"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}