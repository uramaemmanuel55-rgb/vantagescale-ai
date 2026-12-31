import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type TaskRow = {
  id: string;
  title: string;
  priority: string;
  due_date: string | null;
  status: string;
  created_at: string;
};
type BriefRow = { id: string; source: string; created_at: string };

function ago(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

async function HomeContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const email = user?.email ?? "";
  const raw = email.split("@")[0].replace(/[^a-zA-Z].*$/, "") || "there";
  const name = raw.charAt(0).toUpperCase() + raw.slice(1);

  const [openRes, doneRes, briefRes, memberRes, openList, recentTasks, recentBriefs] =
    await Promise.all([
      supabase.from("tasks").select("id", { count: "exact", head: true }).neq("status", "done"),
      supabase.from("tasks").select("id", { count: "exact", head: true }).eq("status", "done"),
      supabase.from("briefs").select("id", { count: "exact", head: true }),
      supabase.from("workspace_members").select("user_id", { count: "exact", head: true }),
      supabase
        .from("tasks")
        .select("id, title, priority, due_date, status, created_at")
        .neq("status", "done")
        .order("due_date", { ascending: true, nullsFirst: false })
        .limit(5),
      supabase
        .from("tasks")
        .select("id, title, priority, due_date, status, created_at")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("briefs")
        .select("id, source, created_at")
        .order("created_at", { ascending: false })
        .limit(4),
    ]);

  const open = (openList.data ?? []) as TaskRow[];
  const tasks = (recentTasks.data ?? []) as TaskRow[];
  const briefs = (recentBriefs.data ?? []) as BriefRow[];

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
  const dateText = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());

  const activity = [
    ...tasks.map((t) => ({
      id: "t" + t.id,
      text: `Task added: ${t.title}`,
      at: t.created_at,
    })),
    ...briefs.map((b) => ({
      id: "b" + b.id,
      text: `Brief written (${b.source === "ai" ? "AI" : "basic"})`,
      at: b.created_at,
    })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 6);

  return (
    <>
      <div className="hm-banner">
        <div>
          <div className="hm-hi">Welcome back,</div>
          <h1 className="hm-name">{name}</h1>
          <div className="hm-sub">Here is what is happening with your business today.</div>
        </div>
        <div className="hm-date">{dateText}</div>
      </div>

      <div className="hm-cards">
        <div className="hm-card">
          <div className="hm-ico">
            <Icon d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </div>
          <div>
            <div className="hm-label">Open tasks</div>
            <div className="hm-value">{openRes.count ?? 0}</div>
          </div>
        </div>
        <div className="hm-card">
          <div className="hm-ico">
            <Icon d="M20 6L9 17l-5-5" />
          </div>
          <div>
            <div className="hm-label">Completed</div>
            <div className="hm-value">{doneRes.count ?? 0}</div>
          </div>
        </div>
        <div className="hm-card">
          <div className="hm-ico">
            <Icon d="M4 6h16M4 12h16M4 18h10" />
          </div>
          <div>
            <div className="hm-label">AI briefs</div>
            <div className="hm-value">{briefRes.count ?? 0}</div>
          </div>
        </div>
        <div className="hm-card">
          <div className="hm-ico">
            <Icon d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75" />
          </div>
          <div>
            <div className="hm-label">Team members</div>
            <div className="hm-value">{memberRes.count ?? 1}</div>
          </div>
        </div>
      </div>

      <div className="hm-grid">
        <div>
          <div className="hm-panel">
            <div className="hm-ph">
              <h3>My tasks</h3>
              <Link href="/dashboard/tasks">View all</Link>
            </div>
            {open.length === 0 ? (
              <p className="hm-empty">
                No open tasks. <Link href="/dashboard/tasks">Add one</Link>.
              </p>
            ) : (
              <div className="hm-rows">
                {open.map((t) => {
                  const overdue = t.due_date && t.due_date < today;
                  return (
                    <div key={t.id} className="hm-row">
                      <div className="hm-rt">
                        {t.title}
                        {t.due_date && (
                          <div className={overdue ? "hm-sub hm-over" : "hm-sub"}>
                            {overdue ? "Overdue " : "Due "}
                            {t.due_date}
                          </div>
                        )}
                      </div>
                      <span className={"pri pri-" + t.priority}>{t.priority}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="hm-panel">
            <div className="hm-ph">
              <h3>Recent activity</h3>
            </div>
            {activity.length === 0 ? (
              <p className="hm-empty">Nothing yet. Add a task to get started.</p>
            ) : (
              <div className="hm-rows">
                {activity.map((a) => (
                  <div key={a.id} className="hm-row">
                    <span className="hm-dot" />
                    <div className="hm-rt">{a.text}</div>
                    <div className="hm-sub">{ago(a.at)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="hm-panel">
            <div className="hm-ph">
              <h3>AI assistant</h3>
            </div>
            <div className="hm-ai-msg">
              Hello {name}. What would you like help with today? A chat
              assistant is coming soon. For now, these shortcuts use the AI that
              already works.
            </div>
            <Link className="hm-ai-btn" href="/dashboard/briefs">
              Write today&apos;s brief
            </Link>
            <Link className="hm-ai-btn" href="/dashboard/tasks">
              Turn a note into tasks
            </Link>
            <Link className="hm-ai-btn" href="/dashboard/team">
              Invite a team member
            </Link>
          </div>

          <div className="hm-panel">
            <div className="hm-ph">
              <h3>Quick actions</h3>
            </div>
            <div className="hm-qa">
              <Link className="hm-tile" href="/dashboard/tasks">
                Create task
              </Link>
              <Link className="hm-tile" href="/dashboard/briefs">
                Write brief
              </Link>
              <Link className="hm-tile" href="/dashboard/team">
                Invite team
              </Link>
              <span className="hm-tile off">Upload document (soon)</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function DashboardHome() {
  return (
    <Suspense fallback={<p className="dash-sub">Loading...</p>}>
      <HomeContent />
    </Suspense>
  );
}
