"use client";

import { useActionState } from "react";
import { extractTasks } from "./ai-actions";

type NoteState = { ok: boolean; message: string };

const initial: NoteState = { ok: false, message: "" };

export default function NoteBox() {
  const [state, formAction, pending] = useActionState(extractTasks, initial);

  return (
    <form action={formAction} className="note-box">
      <label htmlFor="note">Paste an email or note</label>
      <textarea
        id="note"
        name="note"
        rows={5}
        maxLength={4000}
        required
        placeholder="Paste text here. The AI will pull out the tasks."
      />
      <button type="submit" disabled={pending}>
        {pending ? "Reading..." : "Turn into tasks"}
      </button>
      {state.message && (
        <p className={state.ok ? "auth-msg auth-ok" : "auth-msg auth-error"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
