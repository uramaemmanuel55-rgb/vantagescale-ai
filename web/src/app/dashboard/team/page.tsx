import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import TeamForms from "./TeamForms";

async function TeamInfo() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: mem } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!mem) {
    return (
      <p className="auth-msg auth-error">
        No team found. Please log out and log in again.
      </p>
    );
  }

  const { data: ws } = await supabase
    .from("workspaces")
    .select("name, invite_code")
    .eq("id", mem.workspace_id)
    .maybeSingle();

  const { count } = await supabase
    .from("workspace_members")
    .select("user_id", { count: "exact", head: true })
    .eq("workspace_id", mem.workspace_id);

  return (
    <TeamForms
      name={ws?.name ?? "My workspace"}
      code={ws?.invite_code ?? ""}
      isOwner={mem.role === "owner"}
      members={count ?? 1}
    />
  );
}

export default function TeamPage() {
  return (
    <>
      <h1>Team</h1>
      <p className="dash-sub">
        Share one task list with your staff. Give them your invite code and they
        join your team.
      </p>
      <Suspense fallback={<p className="dash-sub">Loading team...</p>}>
        <TeamInfo />
      </Suspense>
    </>
  );
}
