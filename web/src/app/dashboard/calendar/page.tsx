import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type T = {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string;
};

const DOW = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function lagosToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

function shift(ym: string, delta: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

async function CalendarInner({
  searchParams,
}: {
  searchParams: Promise<{ m?: string; d?: string }>;
}) {
  const sp = await searchParams;
  const today = lagosToday();
  const ym =
    sp.m && /^\d{4}-(0[1-9]|1[0-2])$/.test(sp.m) ? sp.m : today.slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const start = `${ym}-01`;
  const end = `${ym}-${String(daysInMonth).padStart(2, "0")}`;

  let sel = start;
  if (sp.d && /^\d{4}-\d{2}-\d{2}$/.test(sp.d) && sp.d.startsWith(ym)) {
    if (Number(sp.d.slice(8)) >= 1 && Number(sp.d.slice(8)) <= daysInMonth) sel = sp.d;
  } else if (today.startsWith(ym)) {
    sel = today;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, status, priority, due_date")
    .gte("due_date", start)
    .lte("due_date", end)
    .order("due_date", { ascending: true });

  const tasks = (data ?? []) as T[];
  const byDay = new Map<string, T[]>();
  for (const t of tasks) {
    const list = byDay.get(t.due_date) ?? [];
    list.push(t);
    byDay.set(t.due_date, list);
  }

  const cells: (string | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`),
  ];

  const monthLabel = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const selLabel = new Date(sel + "T00:00:00Z").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  const selTasks = byDay.get(sel) ?? [];

  return (
    <>
      <h1>Calendar</h1>
      <p className="hm-sub" style={{ marginBottom: 16 }}>
        Every task deadline in your workspace, month by month.
      </p>

      {error && <p className="auth-msg auth-error">Could not load the calendar.</p>}

      <div className="hm-panel">
        <div className="cal-head">
          <h3>{monthLabel}</h3>
          <div className="cal-nav">
            <Link href={`/dashboard/calendar?m=${shift(ym, -1)}`} aria-label="Previous month">
              ‹
            </Link>
            <Link href="/dashboard/calendar">Today</Link>
            <Link href={`/dashboard/calendar?m=${shift(ym, 1)}`} aria-label="Next month">
              ›
            </Link>
          </div>
        </div>

        <div className="cal-grid">
          {DOW.map((d) => (
            <div key={d} className="cal-dow">
              {d}
            </div>
          ))}
          {cells.map((iso, i) => {
            if (!iso) return <div key={"b" + i} className="cal-blank" />;
            const list = byDay.get(iso) ?? [];
            const open = list.filter((t) => t.status !== "done");
            const cls =
              "cal-day" +
              (iso === today ? " is-today" : "") +
              (iso === sel ? " is-sel" : "");
            return (
              <Link key={iso} href={`/dashboard/calendar?m=${ym}&d=${iso}`} className={cls}>
                <span className="cal-num">{Number(iso.slice(8))}</span>
                <span className="cal-dots">
                  {list.slice(0, 3).map((t) => (
                    <i
                      key={t.id}
                      className={"cal-dot pri-dot-" + t.priority + (t.status === "done" ? " done" : "")}
                    />
                  ))}
                  {list.length > 3 && <span className="cal-more">+{list.length - 3}</span>}
                </span>
                {open.length === 0 && list.length > 0 && <span className="cal-all">✓</span>}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="hm-panel">
        <div className="hm-ph">
          <h3>{selLabel}</h3>
          <Link href="/dashboard/tasks">Open tasks</Link>
        </div>
        {selTasks.length === 0 ? (
          <p className="hm-empty">No tasks due on this day.</p>
        ) : (
          <div className="hm-rows">
            {selTasks.map((t) => (
              <div key={t.id} className="hm-row">
                <div className={t.status === "done" ? "hm-rt cal-done" : "hm-rt"}>{t.title}</div>
                {t.status === "in_progress" && <span className="tk-prog">In progress</span>}
                {t.status === "done" && <span className="hm-sub">Done</span>}
                <span className={"pri pri-" + t.priority}>{t.priority}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ m?: string; d?: string }>;
}) {
  return (
    <Suspense fallback={<p className="dash-sub">Loading...</p>}>
      <CalendarInner searchParams={searchParams} />
    </Suspense>
  );
}
