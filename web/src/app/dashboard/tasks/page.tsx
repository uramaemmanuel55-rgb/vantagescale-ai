import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { addTask, toggleTask, deleteTask } from "./actions";
import NoteBox from "./NoteBox";

async function TaskList() {
  const supabase = await createClient();
  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("id, title, status, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="auth-msg auth-error">Could not load tasks.</p>;
  }

  if (!tasks || tasks.length === 0) {
    return <p className="dash-sub">No tasks yet. Add your first one above.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((t) => (
        <li key={t.id} className="task-item">
          <form action={toggleTask}>
            <input type="hidden" name="id" value={t.id} />
            <input type="hidden" name="status" value={t.status} />
            <button
              type="submit"
              className={t.status === "done" ? "task-check is-done" : "task-check"}
              aria-label="Mark task done or open"
            >
              {t.status === "done" ? "✓" : ""}
            </button>
          </form>
          <span className={t.status === "done" ? "task-title is-done" : "task-title"}>
            {t.title}
          </span>
          <form action={deleteTask}>
            <input type="hidden" name="id" value={t.id} />
            <button type="submit" className="task-del">
              Delete
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function TasksPage() {
  return (
    <>
      <h1>Tasks</h1>
      <p className="dash-sub">Add tasks, tick them off, and keep your work organised.</p>

      <form action={addTask} className="task-add">
        <input name="title" required maxLength={200} placeholder="Add a task..." />
        <button type="submit">Add</button>
      </form>

      <NoteBox />

      <Suspense fallback={<p className="dash-sub">Loading tasks...</p>}>
        <TaskList />
      </Suspense>
    </>
  );
}
