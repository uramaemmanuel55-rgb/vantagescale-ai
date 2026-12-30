import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { askAi } from "@/lib/ai";
import { ASSISTANT_SYSTEM, WHATSAPP_LINK } from "@/lib/assistantGuide";

export const maxDuration = 60;

type Msg = { role: "user" | "assistant"; content: string };

const hits = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 12;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (tooMany(ip)) {
    return NextResponse.json(
      {
        reply:
          "You have asked many questions. Please wait a few minutes, or message us on WhatsApp: " +
          WHATSAPP_LINK,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ reply: "Invalid request." }, { status: 400 });
  }

  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw)) {
    return NextResponse.json({ reply: "Invalid request." }, { status: 400 });
  }

  const msgs: Msg[] = [];
  for (const m of raw.slice(-7)) {
    if (typeof m !== "object" || m === null) continue;
    const r = (m as { role?: unknown }).role;
    const c = (m as { content?: unknown }).content;
    if ((r === "user" || r === "assistant") && typeof c === "string") {
      msgs.push({ role: r, content: c.slice(0, 500) });
    }
  }
  const last = msgs[msgs.length - 1];
  if (!last || last.role !== "user" || !last.content.trim()) {
    return NextResponse.json({ reply: "Please type a question." }, { status: 400 });
  }

  let loggedIn = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    loggedIn = Boolean(user);
  } catch {
    loggedIn = false;
  }

  const convo = msgs
    .slice(0, -1)
    .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`)
    .join("\n");

  const userText =
    (loggedIn ? "The visitor is logged in.\n" : "The visitor is not logged in.\n") +
    (convo ? `Conversation so far:\n${convo}\n\n` : "") +
    `Visitor question: ${last.content}`;

  const r = await askAi(ASSISTANT_SYSTEM, userText);
  if (!r.text) {
    return NextResponse.json({
      reply:
        "I am busy right now. Please try again in a minute, or message us on WhatsApp: " +
        WHATSAPP_LINK,
    });
  }
  return NextResponse.json({ reply: r.text.slice(0, 1200) });
}
