"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

const WHATSAPP = "https://wa.me/message/H2BCGRU5QBJ7G1";

export default function AssistantWidget({ loggedIn = false }: { loggedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      content: loggedIn
        ? "Hello! I am the VantageScale Assistant. Ask me how to use tasks, briefs or your team."
        : "Hello! I am the VantageScale Assistant. Ask me anything about VantageScale AI.",
    },
  ]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [msgs, open, busy]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setText("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-7) }),
      });
      const data = (await res.json()) as { reply?: string };
      setMsgs([
        ...next,
        { role: "assistant", content: data.reply ?? "Sorry, something went wrong." },
      ]);
    } catch {
      setMsgs([
        ...next,
        { role: "assistant", content: "Sorry, I could not connect. Please try again." },
      ]);
    }
    setBusy(false);
  }

  const app = loggedIn ? " in-app" : "";

  return (
    <>
      {!open && (
        <button
          type="button"
          className={"as-fab" + app}
          onClick={() => setOpen(true)}
          aria-label="Open the VantageScale Assistant"
        >
          Ask AI
        </button>
      )}
      {open && (
        <div className={"as-panel" + app} role="dialog" aria-label="VantageScale Assistant">
          <div className="as-head">
            <span>VantageScale Assistant</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">
              ×
            </button>
          </div>
          <div className="as-body">
            {msgs.map((m, i) => (
              <div key={i} className={"as-msg " + m.role}>
                {m.content}
              </div>
            ))}
            {busy && <div className="as-msg assistant">Thinking...</div>}
            <div ref={endRef} />
          </div>
          <p className="as-note">
            Do not share passwords or private customer details.{" "}
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
              Talk to a person
            </a>
          </p>
          <form onSubmit={send} className="as-form">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder="Ask a question..."
              aria-label="Your question"
            />
            <button type="submit" disabled={busy}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
