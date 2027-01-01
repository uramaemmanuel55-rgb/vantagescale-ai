"use client";

import { useState } from "react";
import Link from "next/link";

export type Reminder = {
  id: string;
  title: string;
  due_date: string;
  kind: "overdue" | "today" | "tomorrow";
};

const GROUPS: { kind: Reminder["kind"]; label: string }[] = [
  { kind: "overdue", label: "Overdue" },
  { kind: "today", label: "Due today" },
  { kind: "tomorrow", label: "Due tomorrow" },
];

export default function ReminderBell({ items }: { items: Reminder[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rb-wrap">
      <button
        type="button"
        className="rb-btn"
        onClick={() => setOpen(!open)}
        aria-label={`Reminders, ${items.length} waiting`}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {items.length > 0 && <span className="rb-badge">{items.length}</span>}
      </button>

      {open && (
        <div className="rb-panel">
          <div className="rb-title">
            <span>Reminders</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">
              ×
            </button>
          </div>
          {items.length === 0 ? (
            <p className="rb-empty">Nothing is due soon. You are all caught up.</p>
          ) : (
            GROUPS.map((g) => {
              const list = items.filter((i) => i.kind === g.kind);
              if (list.length === 0) return null;
              return (
                <div key={g.kind} className="rb-group">
                  <div className={"rb-label rb-" + g.kind}>{g.label}</div>
                  {list.map((i) => (
                    <Link
                      key={i.id}
                      href="/dashboard/tasks"
                      className="rb-item"
                      onClick={() => setOpen(false)}
                    >
                      <span>{i.title}</span>
                      <span className="rb-date">{i.due_date}</span>
                    </Link>
                  ))}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
