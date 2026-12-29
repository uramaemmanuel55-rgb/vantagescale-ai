import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

type UserRow = {
  user_email: string;
  joined_at: string;
  last_seen: string | null;
  task_count: number;
};

const DAY = 86400000;

function when(iso: string | null): string {
  if (!iso) return "never";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

function joined(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function UsersContent() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("founder_users");
  const users = (data ?? []) as UserRow[];
  const now = Date.now();

  const never = users.filter((u) => !u.last_seen).length;
  const active = users.filter(
    (u) => u.last_seen && now - new Date(u.last_seen).getTime() < 7 * DAY
  ).length;

  return (
    <>
      <div className="fx-title">
        <h1>Users</h1>
        <p className="hm-sub">
          {users.length} people · {active} active in the last 7 days · {never} never came back
        </p>
      </div>

      <div className="hm-panel">
        <div className="hm-rows">
          {users.map((u) => {
            const isNew = now - new Date(u.joined_at).getTime() < 7 * DAY;
            let label = "Never logged in";
            let cls = "warn";
            if (u.last_seen) {
              const recent = now - new Date(u.last_seen).getTime() < 7 * DAY;
              label = recent ? "Active" : "Inactive";
              cls = recent ? "ok" : "idle";
            }
            return (
              <div key={u.user_email} className="hm-row fd-user">
                <div className="hm-rt">
                  {u.user_email}
                  <div className="hm-sub">
                    Joined {joined(u.joined_at)} · last seen {when(u.last_seen)}
                  </div>
                  <div className="fx-tags">
                    {isNew && <span className="fx-st new">New</span>}
                    <span className={"fx-st " + cls}>{label}</span>
                  </div>
                </div>
                <div className="fd-tasks">
                  <strong>{Number(u.task_count)}</strong>
                  <span>tasks</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={<p className="dash-sub">Loading...</p>}>
      <UsersContent />
    </Suspense>
  );
}
