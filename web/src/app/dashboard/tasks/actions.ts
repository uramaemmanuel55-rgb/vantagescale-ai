"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addTask(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const p = String(formData.get("priority") ?? "medium");
  const priority = ["low", "medium", "high"].includes(p) ? p : "medium";

  const due = String(formData.get("due_date") ?? "");
  const due_date = /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : null;

  const supabase = await createClient();
  await supabase.from("tasks").insert({ title, priority, due_date });
  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard");
}

export async function toggleTask(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "open");
  if (!id) return;
  const supabase = await createClient();
  await supabase
    .from("tasks")
    .update({ status: status === "done" ? "open" : "done" })
    .eq("id", id);
  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard");
}

export async function deleteTask(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("tasks").delete().eq("id", id);
  revalidatePath("/dashboard/tasks");
  revalidatePath("/dashboard");
}
