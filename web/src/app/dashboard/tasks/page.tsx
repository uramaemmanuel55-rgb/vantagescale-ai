import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { addTask, toggleTask, setStatus, deleteTask } from "./actions";
import NoteBox from "./NoteBox";

type Member = { member_id: string; member_email: string; member_role: string };

function nameOf(email: string): string {
  return email.split("@")[0];
}

async function AddForm() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("list_team");
  const members = (data ?? []) as Member[];

  return (
    <form action={addTask} className="task-add">
      <input
        className="task-new"
        name="title"
        required
        maxLength={200}
        placeholder="Add a task..."
      />
      <select name="priority" defaultValue="medium" aria-label="Priority">
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <input type="date" name="due_date" aria-label="Due date" />
      <select name="assignee" defaultValue="" aria-label="Assign to">
        <option value="">Assign to: nobody</option>
        {members.map((m) => (
          <option key={m.member_id} value={m.member_id}>
            {nameOf(m.member_email)}
          </option>
        ))}
      </select>
      <button type="submit">Add</button>
    </form>
  );
}

async function TaskList({ view }: { view: string }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: team } = await supabase.rpc("list_team");
  const members = (team ?? []) as Member[];
  const byId = new Map(members.map((m) => [m.member_id, m.member_email]));

  let q = supabase
    .from("tasks")
    .select("id, title, status, priority, due_date, assignee_id, created_at")
    .order("status", { ascending: false })
    .order("created_at", { ascending: false });
  if (view === "mine" && user) q = q.eq("assignee_id", user.id);

  const { data: tasks, error } = await q;

  if (error) {
    return <p className="auth-msg auth-error">Could not load tasks.</p>;
  }

  if (!tasks || tasks.length === 0) {
    return (
      <p className="dash-sub">
        {view === "mine"
          ? "Nothing is assigned to you yet."
          : "No tasks yet. Add your first one above."}
      </p>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <ul className="task-list">
      {tasks.map((t) => {
        const done = t.status === "done";
        const prog = t.status === "in_progress";
        const overdue = !done && t.due_date && t.due_date < today;
        const dueText = t.due_date
          ? new Date(t.due_date + "T00:00:00").toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
            })
          : "";
        const aEmail = t.assignee_id ? byId.get(t.assignee_id) : undefined;
        const who = t.assignee_id
          ? t.assignee_id === user?.id
            ? "you"
            : aEmail
              ? nameOf(aEmail)
              : "a teammate"
          : "";
        return (
          <li key={t.id} className="task-item">
            <form action={toggleTask}>
              <input type="hidden" name="id" value={t.id} />
              <input type="hidden" name="status" value={t.status} />
              <button
                type="submit"
                className={done ? "task-check is-done" : "task-check"}
                aria-label="Mark task done or open"
              >
                {done ? "✓" : ""}
              </button>
            </form>
            <div className="task-main">
              <span className={done ? "task-title is-done" : "task-title"}>
                {t.title}
              </span>
              <div className="task-meta">
                <span className={"pri pri-" + t.priority}>{t.priority}</span>
                {prog && <span className="tk-prog">In progress</span>}
                {dueText && (
                  <span className={overdue ? "due overdue" : "due"}>
                    {overdue ? "Overdue " : "Due "}
                    {dueText}
                  </span>
                )}
                {who && <span className="due">Assigned to {who}</span>}
              </div>
            </div>
            <div className="tk-actions">
              {!done && !prog && (
                <form action={setStatus}>
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="next" value="in_progress" />
                  <button type="submit" className="tk-start">
                    Start
                  </button>
                </form>
              )}
              {prog && (
                <form action={setStatus}>
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="next" value="open" />
                  <button type="submit" className="tk-start">
                    Pause
                  </button>
                </form>
              )}
              <form action={deleteTask}>
                <input type="hidden" name="id" value={t.id} />
                <button type="submit" className="task-del">
                  Delete
                </button>
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

async function TasksInner({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const sp = await searchParams;
  const view = sp.view === "mine" ? "mine" : "all";
  return (
    <>
      <h1>Tasks</h1>
      <p className="dash-sub">
        Add tasks, assign them to your team, and track what is in progress.
      </p>

      <Suspense fallback={<p className="dash-sub">Loading...</p>}>
        <AddForm />
      </Suspense>

      <NoteBox />

      <div className="tk-tabs">
        <Link
          href="/dashboard/tasks"
          className={view === "all" ? "tk-tab on" : "tk-tab"}
        >
          All tasks
        </Link>
        <Link
          href="/dashboard/tasks?view=mine"
          className={view === "mine" ? "tk-tab on" : "tk-tab"}
        >
          Assigned to me
        </Link>
      </div>

      <Suspense fallback={<p className="dash-sub">Loading tasks...</p>}>
        <TaskList view={view} />
      </Suspense>
    </>
  );
}

export default function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  return (
    <Suspense fallback={<p className="dash-sub">Loading...</p>}>
      <TasksInner searchParams={searchParams} />
    </Suspense>
  );
}
