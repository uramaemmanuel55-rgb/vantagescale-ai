"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addTask(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const supabase = await createClient();
  await supabase.from("tasks").insert({ title });
  revalidatePath("/dashboard/tasks");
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
}

export async function deleteTask(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("tasks").delete().eq("id", id);
  revalidatePath("/dashboard/tasks");
}
