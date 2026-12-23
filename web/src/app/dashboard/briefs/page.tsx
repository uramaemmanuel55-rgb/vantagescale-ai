import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { generateBrief, deleteBrief } from "./actions";
import BriefButton from "./BriefButton";

async function BriefList() {
  const supabase = await createClient();
  const { data: briefs, error } = await supabase
    .from("briefs")
    .select("id, content, source, created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return <p className="auth-msg auth-error">Could not load briefs.</p>;
  }

  if (!briefs || briefs.length === 0) {
    return (
      <p className="dash-sub">
        No briefs yet. Tap the button above to write your first one.
      </p>
    );
  }

  return (
    <div className="brief-list">
      {briefs.map((b) => (
        <div key={b.id} className="brief-card">
          <div className="brief-head">
            <span>
              {new Date(b.created_at).toLocaleString("en-GB", {
                timeZone: "Africa/Lagos",
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <span className="brief-src">
              {b.source === "ai" ? "Written by AI" : "Basic summary"}
            </span>
          </div>
          <pre className="brief-body">{b.content}</pre>
          <form action={deleteBrief}>
            <input type="hidden" name="id" value={b.id} />
            <button type="submit" className="task-del">
              Delete
            </button>
          </form>
        </div>
      ))}
    </div>
  );
}

export default function BriefsPage() {
  return (
    <>
      <h1>Briefs</h1>
      <p className="dash-sub">
        One tap writes a short summary of what is overdue, what to do first
        today, and what is coming up.
      </p>

      <form action={generateBrief} className="brief-make">
        <BriefButton />
      </form>

      <Suspense fallback={<p className="dash-sub">Loading briefs...</p>}>
        <BriefList />
      </Suspense>
    </>
  );
}
