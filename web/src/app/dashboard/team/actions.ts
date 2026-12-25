"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type State = { ok: boolean; message: string };

function friendly(msg: string): string {
  if (msg.includes("invalid code")) return "That invite code is not valid.";
  if (msg.includes("leave your current team"))
    return "You are in a team with other people. Ask the owner to remove you first.";
  if (msg.includes("only the owner"))
    return "Only the team owner can do that.";
  if (msg.includes("cannot remove yourself"))
    return "You cannot remove yourself.";
  if (msg.includes("not a member")) return "That person is not in your team.";
  if (msg.includes("not logged in")) return "Please log in again.";
  return "Something went wrong. Please try again.";
}

export async function renameTeam(_p: State, fd: FormData): Promise<State> {
  const name = String(fd.get("name") ?? "").trim();
  if (!name) return { ok: false, message: "Type a team name." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("rename_workspace", { ws_name: name });
  if (error) return { ok: false, message: friendly(error.message) };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Team name saved." };
}

export async function joinTeam(_p: State, fd: FormData): Promise<State> {
  const code = String(fd.get("code") ?? "").trim().toLowerCase().slice(0, 40);
  if (!code) return { ok: false, message: "Type an invite code." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("join_workspace", { code });
  if (error) return { ok: false, message: friendly(error.message) };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "You joined the team. Your tasks moved with you." };
}

export async function newCode(_p: State, _fd: FormData): Promise<State> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("regenerate_invite_code");
  if (error) return { ok: false, message: friendly(error.message) };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "New invite code created. The old code no longer works." };
}

export async function removeMember(_p: State, fd: FormData): Promise<State> {
  const target = String(fd.get("target") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(target)) {
    return { ok: false, message: "Invalid member." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("remove_workspace_member", { target });
  if (error) return { ok: false, message: friendly(error.message) };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Member removed." };
}
