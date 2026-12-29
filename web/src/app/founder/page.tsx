import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Stats = { total_users: number; total_workspaces: number };
type Growth = { g_day: string; g_users: number; g_businesses: number };
type AiDay = { a_day: string; ai_count: number };
type AiSum = { ai_total: number; ai_month: number };
type Ev = { ev_kind: string; ev_label: string; ev_time: string };

const RANGES: Record<string, { days: number; label: string }> = {
  "7": { days: 7, label: "7D" },
  "30": { days: 30, label: "30D" },
  "90": { days: 90, label: "90D" },
  "365": { days: 365, label: "1Y" },
};

const TAGS: Record<string, string> = {
  user: "User",
  business: "Business",
  ai: "AI",
  task: "Task",
};

function ago(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

function shortDay(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

function GrowthChart({ rows }: { rows: Growth[] }) {
  const W = 600;
  const H = 230;
  const L = 38;
  const R = 12;
  const T = 14;
  const B = 28;
  const maxV = Math.max(
    1,
    ...rows.map((r) => Math.max(Number(r.g_users), Number(r.g_businesses)))
  );
  const x = (i: number) =>
    L + (rows.length <= 1 ? 0 : (i / (rows.length - 1)) * (W - L - R));
  const y = (v: number) => T + (1 - v / maxV) * (H - T - B);
  const line = (k: "g_users" | "g_businesses") =>
    rows.map((r, i) => `${x(i).toFixed(1)},${y(Number(r[k])).toFixed(1)}`).join(" ");
  const ticks = [0, Math.round(maxV / 2), maxV];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="fx-svg" role="img" aria-label="Growth chart of users and businesses">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#16233B" strokeWidth="1" />
          <text x={L - 6} y={y(t) + 4} fill="#8FA3C2" fontSize="11" textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      <polyline points={line("g_users")} fill="none" stroke="#2F9BFF" strokeWidth="2.5" />
      <polyline points={line("g_businesses")} fill="none" stroke="#9B5CFF" strokeWidth="2.5" />
      {rows.length > 0 && (
        <>
          <text x={L} y={H - 8} fill="#8FA3C2" fontSize="11" textAnchor="start">
            {shortDay(rows[0].g_day)}
          </text>
          <text x={W - R} y={H - 8} fill="#8FA3C2" fontSize="11" textAnchor="end">
            {shortDay(rows[rows.length - 1].g_day)}
          </text>
        </>
      )}
    </svg>
  );
}

async function OverviewContent({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const sp = await searchParams;
  const key = sp.range && RANGES[sp.range] ? sp.range : "7";

  const supabase = await createClient();
  const [s, g, ad, as, ev] = await Promise.all([
    supabase.rpc("founder_stats"),
    supabase.rpc("founder_growth", { days: RANGES[key].days }),
    supabase.rpc("founder_ai_daily"),
    supabase.rpc("founder_ai_summary"),
    supabase.rpc("founder_activity"),
  ]);

  const stats = ((s.data ?? [])[0] ?? {}) as Partial<Stats>;
  const growth = (g.data ?? []) as Growth[];
  const aiDays = (ad.data ?? []) as AiDay[];
  const aiSum = ((as.data ?? [])[0] ?? {}) as Partial<AiSum>;
  const events = (ev.data ?? []) as Ev[];
  const healthy = !s.error;
  const aiMax = Math.max(1, ...aiDays.map((d) => Number(d.ai_count)));

  return (
    <>
      <div className="fx-title">
        <h1>Founder Dashboard</h1>
        <p className="hm-sub">Real numbers from your platform. Counts and dates only, never what people write.</p>
      </div>

      <div className="hm-banner fx-banner">
        <div>
          <div className="hm-hi">Welcome back, Founder</div>
          <div className="hm-sub">Here is what is happening on your platform today.</div>
          <Link href="/founder/users" className="fx-cta">
            Open users
          </Link>
        </div>
        <div className="fx-vmark" aria-hidden="true">V</div>
      </div>

      <div className="fx-stats">
        <div className="fx-stat">
          <div className="fx-ico c1">U</div>
          <div>
            <div className="hm-label">Total users</div>
            <div className="hm-value">{Number(stats.total_users ?? 0)}</div>
          </div>
        </div>
        <div className="fx-stat">
          <div className="fx-ico c2">B</div>
          <div>
            <div className="hm-label">Businesses</div>
            <div className="hm-value">{Number(stats.total_workspaces ?? 0)}</div>
          </div>
        </div>
        <div className="fx-stat off">
          <div className="fx-ico c3">S</div>
          <div>
            <div className="hm-label">Subscribers</div>
            <div className="hm-value">Soon</div>
          </div>
        </div>
        <div className="fx-stat off">
          <div className="fx-ico c4">N</div>
          <div>
            <div className="hm-label">Revenue</div>
            <div className="hm-value">Soon</div>
          </div>
        </div>
      </div>

      <div className="fx-row2">
        <div className="hm-panel">
          <div className="fx-ph">
            <div>
              <h3>Platform growth</h3>
              <div className="hm-sub">Users and businesses over time</div>
            </div>
            <div className="fx-pills">
              {Object.entries(RANGES).map(([k, v]) => (
                <Link
                  key={k}
                  href={`/founder?range=${k}`}
                  className={k === key ? "fx-pill on" : "fx-pill"}
                >
                  {v.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="fx-legend">
            <span><i className="fx-dot" style={{ background: "#2F9BFF" }} /> Users</span>
            <span><i className="fx-dot" style={{ background: "#9B5CFF" }} /> Businesses</span>
          </div>
          {growth.length > 0 ? (
            <GrowthChart rows={growth} />
          ) : (
            <p className="hm-empty">No data yet.</p>
          )}
        </div>

        <div>
          <div className="hm-panel">
            <h3>AI usage</h3>
            <div className="hm-sub">AI briefs written, last 30 days</div>
            <div className="fx-big">{Number(aiSum.ai_month ?? 0)}</div>
            <div className="fx-bars">
              {aiDays.map((d) => (
                <div
                  key={d.a_day}
                  className="fx-barcol"
                  style={{ height: `${Math.max(6, (Number(d.ai_count) / aiMax) * 100)}%` }}
                  title={`${shortDay(d.a_day)}: ${Number(d.ai_count)}`}
                />
              ))}
            </div>
            <div className="hm-sub">All time: {Number(aiSum.ai_total ?? 0)} AI briefs</div>
          </div>

          <div className="hm-panel">
            <h3>System health</h3>
            <div className={healthy ? "fx-ok" : "fx-bad"}>
              {healthy ? "Database is responding" : "Problem reaching the database"}
            </div>
            <div className="hm-sub">Uptime tracking is not set up yet.</div>
          </div>
        </div>
      </div>

      <div className="fx-row2b">
        <div className="hm-panel">
          <div className="fx-ph">
            <h3>Recent activity</h3>
          </div>
          {events.length === 0 ? (
            <p className="hm-empty">Nothing yet.</p>
          ) : (
            <div className="hm-rows">
              {events.map((e, i) => (
                <div key={i} className="hm-row">
                  <div className="hm-rt">{e.ev_label}</div>
                  <div className="hm-sub">{ago(e.ev_time)}</div>
                  <span className={"fx-tag fx-tag-" + e.ev_kind}>{TAGS[e.ev_kind] ?? e.ev_kind}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="hm-panel">
          <h3>Quick actions</h3>
          <div className="hm-qa" style={{ marginTop: 12 }}>
            <Link className="hm-tile" href="/founder/users">Manage users</Link>
            <Link className="hm-tile" href="/dashboard">Open my app</Link>
            <span className="hm-tile off">View analytics (soon)</span>
            <span className="hm-tile off">System settings (soon)</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default function FounderOverview({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  return (
    <Suspense fallback={<p className="dash-sub">Loading...</p>}>
      <OverviewContent searchParams={searchParams} />
    </Suspense>
  );
}
