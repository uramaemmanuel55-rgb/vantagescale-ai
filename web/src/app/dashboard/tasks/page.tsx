import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { addTask, toggleTask, deleteTask } from "./actions";
import NoteBox from "./NoteBox";

async function TaskList() {
  const supabase = await createClient();
  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("id, title, status, priority, due_date, created_at")
    .order("status", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="auth-msg auth-error">Could not load tasks.</p>;
  }

  if (!tasks || tasks.length === 0) {
    return <p className="dash-sub">No tasks yet. Add your first one above.</p>;
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <ul className="task-list">
      {tasks.map((t) => {
        const done = t.status === "done";
        const overdue = !done && t.due_date && t.due_date < today;
        const dueText = t.due_date
          ? new Date(t.due_date + "T00:00:00").toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
            })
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
                {dueText && (
                  <span className={overdue ? "due overdue" : "due"}>
                    {overdue ? "Overdue " : "Due "}
                    {dueText}
                  </span>
                )}
              </div>
            </div>
            <form action={deleteTask}>
              <input type="hidden" name="id" value={t.id} />
              <button type="submit" className="task-del">
                Delete
              </button>
            </form>
          </li>
        );
      })}
    </ul>
  );
}

export default function TasksPage() {
  return (
    <>
      <h1>Tasks</h1>
      <p className="dash-sub">
        Add tasks, set priorities and due dates, and keep your work organised.
      </p>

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
        <button type="submit">Add</button>
      </form>

      <NoteBox />

      <Suspense fallback={<p className="dash-sub">Loading tasks...</p>}>
        <TaskList />
      </Suspense>
    </>
  );
}
