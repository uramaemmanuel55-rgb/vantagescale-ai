"use client";

import { useActionState } from "react";
import { createAutomation } from "./actions";

type State = { ok: boolean; message: string };
const init: State = { ok: false, message: "" };

export default function NewAutomation() {
  const [s, action, pending] = useActionState(createAutomation, init);
  return (
    <form action={action} className="team-box">
      <label htmlFor="wf-name">Name</label>
      <input id="wf-name" name="name" maxLength={80} placeholder="Weekly order review" required />
      <label htmlFor="wf-ins">What should happen?</label>
      <textarea
        id="wf-ins"
        name="instruction"
        rows={4}
        maxLength={1000}
        required
        placeholder="Example: Create an urgent task for the operations manager to review pending customer orders, due tomorrow."
      />
      <p className="dash-sub" style={{ marginBottom: 12 }}>
        Trigger: run on demand. Scheduled runs are coming later.
      </p>
      <button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Create automation"}
      </button>
      {s.message && (
        <p className={s.ok ? "auth-msg auth-ok" : "auth-msg auth-error"}>{s.message}</p>
      )}
    </form>
  );
}
