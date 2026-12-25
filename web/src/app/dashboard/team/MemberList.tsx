"use client";

import { useActionState, useState } from "react";
import { removeMember } from "./actions";

type Member = {
  member_id: string;
  member_email: string;
  member_role: string;
  joined_at: string;
};
type State = { ok: boolean; message: string };
const init: State = { ok: false, message: "" };

function Row({ m }: { m: Member }) {
  const [state, action, pending] = useActionState(removeMember, init);
  const [sure, setSure] = useState(false);
  const isOwner = m.member_role === "owner";

  return (
    <li className="member-row">
      <div className="member-top">
        <div className="member-info">
          <span className="member-email">{m.member_email}</span>
          <span className="member-role">{isOwner ? "Owner" : "Member"}</span>
        </div>
        {!isOwner && (
          <form action={action} className="member-actions">
            <input type="hidden" name="target" value={m.member_id} />
            {sure ? (
              <>
                <button type="submit" disabled={pending} className="member-remove">
                  {pending ? "Removing..." : "Yes, remove"}
                </button>
                <button
                  type="button"
                  onClick={() => setSure(false)}
                  className="member-cancel"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setSure(true)}
                className="member-remove"
              >
                Remove
              </button>
            )}
          </form>
        )}
      </div>
      {state.message && (
        <p className={state.ok ? "auth-msg auth-ok" : "auth-msg auth-error"}>
          {state.message}
        </p>
      )}
    </li>
  );
}

export default function MemberList({ members }: { members: Member[] }) {
  return (
    <div className="team-box">
      <label>People in your team</label>
      <ul className="member-list">
        {members.map((m) => (
          <Row key={m.member_id} m={m} />
        ))}
      </ul>
      <p className="dash-sub" style={{ marginBottom: 0 }}>
        Removing someone keeps the tasks they added. They get their own empty
        workspace.
      </p>
    </div>
  );
}
