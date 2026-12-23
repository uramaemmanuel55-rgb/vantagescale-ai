export type AiText = { text: string; source: string; errors: string[] };

const SKIP = /whisper|tts|guard|orpheus|playai|embed|transcri|safeguard|vision/i;
const PREFER = [
  "llama-3.3-70b",
  "gpt-oss-20b",
  "llama-3.1-8b",
  "gpt-oss-120b",
  "qwen",
  "llama",
];

async function pickGroqModels(apiKey: string): Promise<string[]> {
  const forced = (process.env.GROQ_MODEL ?? "").trim();
  let ids: string[] = [];
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const data = (await res.json()) as { data?: { id?: string }[] };
      ids = (data.data ?? []).map((m) => m.id ?? "").filter(Boolean);
    }
  } catch {
    ids = [];
  }
  ids = ids.filter((id) => !SKIP.test(id));
  const picked: string[] = forced ? [forced] : [];
  for (const p of PREFER) {
    const hit = ids.find((id) => id.includes(p) && !picked.includes(id));
    if (hit) picked.push(hit);
    if (picked.length >= 2) break;
  }
  return picked;
}

function clean(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

export async function askAi(system: string, user: string): Promise<AiText> {
  const errors: string[] = [];

  const groqKey = (process.env.GROQ_API_KEY ?? "").trim();
  if (groqKey) {
    const models = await pickGroqModels(groqKey);
    if (models.length === 0) errors.push("groq: no models listed");
    for (const model of models) {
      try {
        const res = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${groqKey}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                { role: "system", content: system },
                { role: "user", content: user },
              ],
              temperature: 0.3,
            }),
            signal: AbortSignal.timeout(15000),
          }
        );
        if (!res.ok) {
          errors.push(`groq ${model}: ${res.status}`);
          continue;
        }
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = clean(data.choices?.[0]?.message?.content ?? "");
        if (text) return { text, source: "Groq", errors };
        errors.push(`groq ${model}: empty`);
      } catch (e) {
        errors.push(`groq ${model}: ${e instanceof Error ? e.name : "error"}`);
      }
    }
  }

  const geminiKey = (process.env.GEMINI_API_KEY ?? "").trim();
  if (geminiKey) {
    const model = process.env.GEMINI_MODEL || "gemini-3.7-flash";
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: system + "\n\n" + user }] }],
            generationConfig: { thinkingConfig: { thinkingLevel: "low" } },
          }),
          signal: AbortSignal.timeout(15000),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = clean(data.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
        if (text) return { text, source: "Gemini", errors };
        errors.push(`gemini ${model}: empty`);
      } else {
        errors.push(`gemini ${model}: ${res.status}`);
      }
    } catch (e) {
      errors.push(`gemini ${model}: ${e instanceof Error ? e.name : "error"}`);
    }
  }

  return { text: "", source: "", errors };
}
