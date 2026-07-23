import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Task = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  subject: string;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "completed";
  due_date: string | null;
  created_at: string;
  updated_at: string;
};

export type TaskInput = {
  title: string;
  description?: string;
  subject?: string;
  priority: Task["priority"];
  status: Task["status"];
  due_date: string | null;
};

// We type-cast since the generated types haven't been refreshed.
type DB = Database & {
  public: {
    Tables: {
      tasks: { Row: Task; Insert: TaskInput & { user_id: string }; Update: Partial<TaskInput> };
      profiles: {
        Row: { id: string; full_name: string; email: string | null; created_at: string; updated_at: string };
        Insert: { id: string; full_name?: string; email?: string | null };
        Update: { full_name?: string };
      };
    };
  };
};
const db = supabase as unknown as ReturnType<typeof getTypedClient>;
function getTypedClient() {
  // helper for type only
  return supabase as unknown as import("@supabase/supabase-js").SupabaseClient<DB>;
}

export async function listTasks(): Promise<Task[]> {
  const { data, error } = await db.from("tasks").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Task[];
}

export async function createTask(input: TaskInput): Promise<Task> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Not authenticated");
  const { data, error } = await db.from("tasks").insert({ ...input, user_id: u.user.id }).select().single();
  if (error) throw error;
  return data as Task;
}

export async function updateTask(id: string, patch: Partial<TaskInput>): Promise<Task> {
  const { data, error } = await db.from("tasks").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return data as Task;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await db.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

export async function getProfile() {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Not authenticated");
  const { data, error } = await db.from("profiles").select("*").eq("id", u.user.id).maybeSingle();
  if (error) throw error;
  return { profile: data, email: u.user.email ?? "" };
}

export async function updateProfile(full_name: string) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error("Not authenticated");
  const { error } = await db.from("profiles").update({ full_name }).eq("id", u.user.id);
  if (error) throw error;
}