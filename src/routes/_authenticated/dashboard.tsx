import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listTasks } from "@/lib/tasks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, AlertTriangle, ListChecks, ArrowRight } from "lucide-react";
import { isOverdue, isUpcoming, formatDueDate, statusBadgeClass, STATUS_LABEL } from "@/lib/task-helpers";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — StudyFlow" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data: tasks = [], isLoading } = useQuery({ queryKey: ["tasks"], queryFn: listTasks });

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const pending = tasks.filter((t) => t.status !== "completed").length;
  const overdue = tasks.filter(isOverdue).length;
  const upcoming = tasks.filter(isUpcoming).sort((a, b) => +new Date(a.due_date!) - +new Date(b.due_date!)).slice(0, 5);
  const pct = total ? Math.round((completed / total) * 100) : 0;

  const chartData = [
    { name: "Completed", value: completed, fill: "var(--color-success)" },
    { name: "In progress", value: tasks.filter((t) => t.status === "in_progress").length, fill: "var(--color-warning)" },
    { name: "Pending", value: tasks.filter((t) => t.status === "pending").length, fill: "var(--color-destructive)" },
  ];

  const stats = [
    { label: "Total tasks", value: total, icon: ListChecks, tone: "text-primary bg-primary/15" },
    { label: "Completed", value: completed, icon: CheckCircle2, tone: "text-success bg-success/15" },
    { label: "Pending", value: pending, icon: Clock, tone: "text-warning-foreground bg-warning/20" },
    { label: "Overdue", value: overdue, icon: AlertTriangle, tone: "text-destructive bg-destructive/15" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Your study workload at a glance.</p>
        </div>
        <Button asChild className="gradient-violet border-0 text-white hover:opacity-90">
          <Link to="/tasks">Manage tasks <ArrowRight className="ml-1 h-4 w-4" /></Link>
        </Button>
      </div>

      {overdue > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-4 w-4" />
          You have <strong>{overdue}</strong> overdue task{overdue > 1 ? "s" : ""}. Catch up before they pile up.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="overflow-hidden">
            <CardContent className="flex items-center gap-4 p-5">
              <div className={`grid h-12 w-12 place-items-center rounded-xl ${s.tone}`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">{s.label}</div>
                <div className="font-display text-2xl font-bold">{isLoading ? "—" : s.value}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm text-muted-foreground">Completion</div>
                <div className="font-display text-4xl font-bold">{pct}%</div>
              </div>
              <div className="text-sm text-muted-foreground">
                {completed} of {total} done
              </div>
            </div>
            <Progress value={pct} className="h-3" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">By status</CardTitle>
          </CardHeader>
          <CardContent className="h-[200px]">
            {total === 0 ? (
              <div className="grid h-full place-items-center text-sm text-muted-foreground">No tasks yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} stroke="none">
                    {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-display">Upcoming deadlines</CardTitle>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing due in the next 7 days. Enjoy! ✨</p>
          ) : (
            <ul className="divide-y divide-border">
              {upcoming.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{t.title}</div>
                    <div className="text-xs text-muted-foreground">{t.subject || "—"} · {formatDueDate(t.due_date)}</div>
                  </div>
                  <Badge variant="outline" className={statusBadgeClass(t.status)}>{STATUS_LABEL[t.status]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}