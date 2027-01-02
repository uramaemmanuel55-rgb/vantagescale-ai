import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { runAutomation, toggleAutomation, deleteAutomation } from "./actions";
import NewAutomation from "./NewAutomation";
import RunButton from "./RunButton";

type Auto = {
  id: string;
  name: string;
  instruction: string;
  status: string;
  run_count: number;
  last_run_at: string | null;
};
type Run = {
  id: string;
  automation_id: string;
  status: string;
  summary: string;
  log: string;
  tasks_created: number;
  created_at: string;
};

function when(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function Content() {
  const supabase = await createClient();
  const [a, r] = await Promise.all([
    supabase
      .from("automations")
      .select("id, name, instruction, status, run_count, last_run_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("automation_runs")
      .select("id, automation_id, status, summary, log, tasks_created, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);
  const autos = (a.data ?? []) as Auto[];
  const runs = (r.data ?? []) as Run[];
  const nameOf = new Map(autos.map((x) => [x.id, x.name]));

  return (
    <>
      <NewAutomation />

      {autos.length === 0 ? (
        <p className="dash-sub">No automations yet. Create your first one above.</p>
      ) : (
        autos.map((x) => {
          const active = x.status === "active";
          return (
            <div key={x.id} className="hm-panel wf-card">
              <div className="wf-head">
                <h3>{x.name}</h3>
                <span className={active ? "wf-badge on" : "wf-badge"}>
                  {active ? "Active" : "Paused"}
                </span>
              </div>
              <div className="hm-sub">
                Run on demand · {x.run_count} run{x.run_count === 1 ? "" : "s"}
                {x.last_run_at ? ` · last run ${when(x.last_run_at)}` : ""}
              </div>
              <p className="wf-text">{x.instruction}</p>
              <div className="wf-actions">
                {active && (
                  <form action={runAutomation}>
                    <input type="hidden" name="id" value={x.id} />
                    <RunButton />
                  </form>
                )}
                <form action={toggleAutomation}>
                  <input type="hidden" name="id" value={x.id} />
                  <input type="hidden" name="next" value={active ? "paused" : "active"} />
                  <button type="submit" className="wf-alt">
                    {active ? "Pause" : "Resume"}
                  </button>
                </form>
                <form action={deleteAutomation}>
                  <input type="hidden" name="id" value={x.id} />
                  <button type="submit" className="wf-alt wf-del">
                    Delete
                  </button>
                </form>
              </div>
            </div>
          );
        })
      )}

      <div className="hm-panel">
        <div className="hm-ph">
          <h3>Run history</h3>
        </div>
        {runs.length === 0 ? (
          <p className="hm-empty">No runs yet. Tap Run now on an automation to see its log.</p>
        ) : (
          runs.map((x) => (
            <div key={x.id} className="wf-run-row">
              <div className="wf-head">
                <strong>{nameOf.get(x.automation_id) ?? "Automation"}</strong>
                <span className={x.status === "success" ? "wf-res ok" : "wf-res bad"}>
                  {x.status === "success" ? `Success · ${x.tasks_created} task(s)` : "Failed"}
                </span>
              </div>
              <div className="hm-sub">{when(x.created_at)}</div>
              <p className="wf-text">{x.summary}</p>
              {x.log && <pre className="wf-log">{x.log}</pre>}
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default function WorkflowsPage() {
  return (
    <>
      <h1>Workflows</h1>
      <p className="hm-sub" style={{ marginBottom: 16 }}>
        Describe a process in your own words. The AI creates the tasks, assigns them to your
        team and logs every run.
      </p>
      <Suspense fallback={<p className="dash-sub">Loading...</p>}>
        <Content />
      </Suspense>
    </>
  );
}
