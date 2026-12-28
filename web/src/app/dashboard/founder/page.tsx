import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Stats = {
  total_users: number;
  new_week: number;
  active_today: number;
  total_tasks: number;
  total_briefs: number;
  total_workspaces: number;
};
type UserRow = {
  user_email: string;
  joined_at: string;
  last_seen: string | null;
  task_count: number;
};
type DayRow = { day: string; signups: number };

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

async function FounderContent() {
  const supabase = await createClient();
  const { data: ok } = await supabase.rpc("is_founder");
  if (ok !== true) redirect("/dashboard");

  const [s, u, d] = await Promise.all([
    supabase.rpc("founder_stats"),
    supabase.rpc("founder_users"),
    supabase.rpc("founder_daily"),
  ]);

  const stats = ((s.data ?? [])[0] ?? {}) as Partial<Stats>;
  const users = (u.data ?? []) as UserRow[];
  const days = (d.data ?? []) as DayRow[];
  const max = Math.max(1, ...days.map((x) => Number(x.signups)));

  const cards: [string, number][] = [
    ["Total sign-ups", Number(stats.total_users ?? 0)],
    ["New this week", Number(stats.new_week ?? 0)],
    ["Active in 24 hours", Number(stats.active_today ?? 0)],
    ["Tasks created", Number(stats.total_tasks ?? 0)],
    ["Briefs written", Number(stats.total_briefs ?? 0)],
    ["Teams", Number(stats.total_workspaces ?? 0)],
  ];

  return (
    <>
      <h1>Founder dashboard</h1>
      <p className="hm-sub" style={{ marginBottom: 18 }}>
        Visible only to you. It shows counts and dates, never what people write.
      </p>

      <div className="fd-cards">
        {cards.map(([label, value]) => (
          <div key={label} className="hm-card fd-card">
            <div>
              <div className="hm-label">{label}</div>
              <div className="hm-value">{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="hm-panel">
        <div className="hm-ph">
          <h3>Sign-ups, last 7 days</h3>
        </div>
        <div className="fd-chart">
          {days.map((x) => (
            <div key={x.day} className="fd-col">
              <div className="fd-n">{Number(x.signups)}</div>
              <div
                className="fd-bar"
                style={{ height: `${Math.max(4, (Number(x.signups) / max) * 100)}%` }}
              />
              <div className="fd-d">
                {new Date(x.day + "T00:00:00").toLocaleDateString("en-GB", {
                  weekday: "short",
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="hm-panel">
        <div className="hm-ph">
          <h3>Users ({users.length})</h3>
        </div>
        <div className="hm-rows">
          {users.map((x) => (
            <div key={x.user_email} className="hm-row fd-user">
              <div className="hm-rt">
                {x.user_email}
                <div className="hm-sub">
                  Joined {joined(x.joined_at)} · last seen {when(x.last_seen)}
                </div>
              </div>
              <div className="fd-tasks">
                <strong>{Number(x.task_count)}</strong>
                <span>tasks</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function FounderPage() {
  return (
    <Suspense fallback={<p className="dash-sub">Loading...</p>}>
      <FounderContent />
    </Suspense>
  );
}
