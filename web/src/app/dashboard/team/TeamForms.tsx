"use client";

import { useActionState } from "react";
import { renameTeam, joinTeam, newCode } from "./actions";

type State = { ok: boolean; message: string };
const init: State = { ok: false, message: "" };

function Msg({ s }: { s: State }) {
  if (!s.message) return null;
  return (
    <p className={s.ok ? "auth-msg auth-ok" : "auth-msg auth-error"}>
      {s.message}
    </p>
  );
}

export default function TeamForms({
  name,
  code,
  isOwner,
  members,
}: {
  name: string;
  code: string;
  isOwner: boolean;
  members: number;
}) {
  const [r, rAction, rPending] = useActionState(renameTeam, init);
  const [j, jAction, jPending] = useActionState(joinTeam, init);
  const [c, cAction, cPending] = useActionState(newCode, init);

  return (
    <>
      <div className="team-box">
        <label>Your team</label>
        <p className="team-name">{name}</p>
        <p className="dash-sub" style={{ marginBottom: 0 }}>
          {members} member{members === 1 ? "" : "s"} · You are the{" "}
          {isOwner ? "owner" : "member"}
        </p>
      </div>

      <div className="team-box">
        <label>Invite code</label>
        <p className="code-pill">{code}</p>
        <p className="dash-sub" style={{ marginBottom: 12 }}>
          Anyone with this code can join your team and see all its tasks and
          briefs. Share it only with people you trust.
        </p>
        {isOwner && (
          <form action={cAction}>
            <button type="submit" disabled={cPending} className="team-alt">
              {cPending ? "Working..." : "Make a new code"}
            </button>
            <Msg s={c} />
          </form>
        )}
      </div>

      {isOwner && (
        <form action={rAction} className="team-box">
          <label htmlFor="name">Rename your team</label>
          <input id="name" name="name" maxLength={80} defaultValue={name} />
          <button type="submit" disabled={rPending}>
            {rPending ? "Saving..." : "Save name"}
          </button>
          <Msg s={r} />
        </form>
      )}

      <form action={jAction} className="team-box">
        <label htmlFor="code">Join another team</label>
        <input id="code" name="code" placeholder="Paste an invite code" />
        <p className="dash-sub" style={{ marginBottom: 12 }}>
          Joining moves your tasks and briefs into that team.
        </p>
        <button type="submit" disabled={jPending}>
          {jPending ? "Joining..." : "Join team"}
        </button>
        <Msg s={j} />
      </form>
    </>
  );
}
