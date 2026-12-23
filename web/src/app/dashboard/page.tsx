import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function Cards() {
  const supabase = await createClient();
  const { count } = await supabase
    .from("tasks")
    .select("id", { count: "exact", head: true })
    .eq("status", "open");

  const { count: briefCount } = await supabase
    .from("briefs")
    .select("id", { count: "exact", head: true });

  return (
    <div className="dash-cards">
      <div className="dash-card">
        <div className="label">Open tasks</div>
        <div className="value">{count ?? 0}</div>
      </div>
      <div className="dash-card">
        <div className="label">Documents</div>
        <div className="value">0</div>
      </div>
      <div className="dash-card">
        <div className="label">AI briefs</div>
        <div className="value">{briefCount ?? 0}</div>
      </div>
    </div>
  );
}

export default function DashboardHome() {
  return (
    <>
      <h1>Welcome to VantageScale AI</h1>
      <p className="dash-sub">
        Your business operations hub. Tasks, documents and AI briefs will
        appear here.
      </p>

      <Suspense fallback={<p className="dash-sub">Loading...</p>}>
        <Cards />
      </Suspense>
    </>
  );
}
