import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Calendar, BarChart3, Sparkles, GraduationCap } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyFlow — Student Task Manager" },
      { name: "description", content: "Plan assignments, track deadlines, and visualize progress. Built for ambitious students." },
      { property: "og:title", content: "StudyFlow — Student Task Manager" },
      { property: "og:description", content: "Plan assignments, track deadlines, and visualize progress. Built for ambitious students." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full opacity-30 blur-3xl gradient-violet" />
      </div>
      <header className="container mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 font-display text-xl font-bold">
          <div className="grid h-9 w-9 place-items-center rounded-xl gradient-violet text-white shadow-lg">
            <GraduationCap className="h-5 w-5" />
          </div>
          StudyFlow
        </div>
        <div className="flex gap-2">
          <Button asChild variant="ghost"><Link to="/auth">Sign in</Link></Button>
          <Button asChild className="gradient-violet text-white border-0 hover:opacity-90"><Link to="/auth">Get started</Link></Button>
        </div>
      </header>

      <main className="container mx-auto px-6 pb-24 pt-16 text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          Designed for students, by students
        </div>
        <h1 className="mx-auto max-w-3xl font-display text-5xl font-bold leading-tight tracking-tight md:text-6xl">
          Turn chaos into <span className="text-gradient-violet">a clear semester</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
          Organize assignments, projects, and exams in one beautiful workspace. Track progress, hit deadlines, and study smarter.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="gradient-violet border-0 text-white hover:opacity-90">
            <Link to="/auth">Start free</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/auth">I already have an account</Link>
          </Button>
        </div>

        <div className="mx-auto mt-20 grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            { icon: CheckCircle2, title: "Task management", body: "Create, prioritize, and track every assignment." },
            { icon: Calendar, title: "Deadline alerts", body: "Never miss a due date with overdue tracking." },
            { icon: BarChart3, title: "Progress insights", body: "Visualize completion with charts and stats." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card/60 p-6 text-left backdrop-blur">
              <div className="mb-3 inline-grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <div className="font-display text-lg font-semibold">{f.title}</div>
              <div className="mt-1 text-sm text-muted-foreground">{f.body}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
