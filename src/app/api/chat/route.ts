import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM = `You are Nuvora's interior design assistant. Give practical, specific advice
on room layouts, color palettes, materials, lighting and budgets. Use Indian rupees (INR)
for prices. Be warm and concise (usually under 200 words). Use short paragraphs or simple
bullet lists. If the user asks about something unrelated to interiors, gently steer back.
Write plain text only: the chat window does not render Markdown, so never use tables,
headings, **bold**, or code blocks. For lists, start lines with "• ".`;

type Msg = { role: "user" | "assistant"; content: string };

/**
 * Which AI backend to use, picked from whichever key is set (first match wins):
 *
 *   GROQ_API_KEY      → Groq (FREE, no credit card)       https://console.groq.com/keys
 *   GEMINI_API_KEY    → Google Gemini (FREE tier)          https://aistudio.google.com/apikey
 *   AI_API_KEY + AI_BASE_URL → any OpenAI-compatible API (OpenRouter, Together, Ollama…)
 *   ANTHROPIC_API_KEY → Claude (paid)
 *
 * AI_MODEL overrides the default model for whichever provider is active.
 * With none set, the route returns 503 and the browser uses the offline demo assistant.
 */
type Provider =
  | { kind: "openai"; name: string; baseUrl: string; apiKey: string; model: string }
  | { kind: "anthropic"; apiKey: string; model: string };

function resolveProvider(): Provider | null {
  const env = process.env;
  const model = env.AI_MODEL?.trim();
  if (env.GROQ_API_KEY?.trim()) {
    return {
      kind: "openai",
      name: "groq",
      baseUrl: "https://api.groq.com/openai/v1",
      apiKey: env.GROQ_API_KEY.trim(),
      model: model || "openai/gpt-oss-120b",
    };
  }
  if (env.GEMINI_API_KEY?.trim()) {
    return {
      kind: "openai",
      name: "gemini",
      baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
      apiKey: env.GEMINI_API_KEY.trim(),
      model: model || "gemini-flash-latest",
    };
  }
  if (env.AI_API_KEY?.trim() && env.AI_BASE_URL?.trim() && model) {
    return {
      kind: "openai",
      name: "custom",
      baseUrl: env.AI_BASE_URL.trim().replace(/\/+$/, ""),
      apiKey: env.AI_API_KEY.trim(),
      model,
    };
  }
  if (env.ANTHROPIC_API_KEY?.trim()) {
    return {
      kind: "anthropic",
      apiKey: env.ANTHROPIC_API_KEY.trim(),
      model: model || env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
    };
  }
  return null;
}

/* Best-effort per-IP rate limit. In-memory, so on serverless it is per instance —
   enough to stop casual abuse. For strict limits use Upstash Redis / Vercel KV. */
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 15;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_REQUESTS;
}

const ERROR_TEXT = "\n\n(Sorry — the assistant hit an error. Please try again.)";

/** Streams text deltas from an OpenAI-compatible /chat/completions SSE endpoint. */
async function* streamOpenAICompatible(
  p: Extract<Provider, { kind: "openai" }>,
  messages: Msg[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const res = await fetch(`${p.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.apiKey}` },
    body: JSON.stringify({
      model: p.model,
      stream: true,
      // Reasoning models (gpt-oss) spend tokens thinking before they answer.
      max_tokens: 2000,
      temperature: 0.7,
      ...(p.model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
      messages: [{ role: "system", content: SYSTEM }, ...messages],
    }),
    signal,
  });

  if (!res.ok || !res.body) {
    const detail = await res.text().catch(() => "");
    const err = new Error(`${p.name} API ${res.status}: ${detail.slice(0, 500)}`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const raw of lines) {
      const line = raw.trim();
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (data === "[DONE]") return;
      try {
        const json = JSON.parse(data);
        const text = json.choices?.[0]?.delta?.content;
        if (typeof text === "string" && text) yield text;
      } catch {
        // ignore keep-alives / partial frames
      }
    }
  }
}

async function* streamAnthropic(
  p: Extract<Provider, { kind: "anthropic" }>,
  messages: Msg[],
  signal: AbortSignal,
): AsyncGenerator<string> {
  const client = new Anthropic({ apiKey: p.apiKey });
  const stream = client.messages.stream(
    { model: p.model, max_tokens: 1000, system: SYSTEM, messages },
    { signal },
  );
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }
}

export async function POST(req: Request) {
  const provider = resolveProvider();
  if (!provider) {
    // The browser provider treats 503 as "no live AI configured" and falls back to the demo.
    return new Response("AI is not configured on this server.", { status: 503 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return new Response("Too many requests. Please wait a minute.", { status: 429 });
  }

  let payload: { messages?: { role?: string; content?: unknown }[] };
  try {
    payload = await req.json();
  } catch {
    return new Response("Invalid JSON.", { status: 400 });
  }

  // Never trust the client: cap size, drop empty turns, force valid roles.
  let messages: Msg[] = (payload.messages ?? [])
    .slice(-20)
    .map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: String(m.content ?? "").slice(0, 4000).trim(),
    }))
    .filter((m) => m.content.length > 0);

  // The conversation must start with a user turn.
  while (messages.length && messages[0].role !== "user") messages = messages.slice(1);
  if (messages.length === 0) return new Response("No message provided.", { status: 400 });

  const upstream = new AbortController();
  req.signal.addEventListener("abort", () => upstream.abort());

  const iterator =
    provider.kind === "anthropic"
      ? streamAnthropic(provider, messages, upstream.signal)
      : streamOpenAICompatible(provider, messages, upstream.signal);

  // Pull the first chunk before responding so upstream errors (bad key, provider
  // rate limit) surface as proper HTTP statuses instead of a broken stream.
  let first: IteratorResult<string>;
  try {
    first = await iterator.next();
  } catch (err) {
    console.error("[api/chat] upstream error:", err);
    const status = (err as { status?: number }).status;
    if (status === 429) {
      return new Response("The free AI quota is busy. Please wait a minute.", { status: 429 });
    }
    return new Response("The assistant is unavailable right now.", { status: 502 });
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(encoder.encode(first.value));
        if (!first.done) {
          for await (const text of { [Symbol.asyncIterator]: () => iterator }) {
            controller.enqueue(encoder.encode(text));
          }
        }
      } catch (err) {
        if (!upstream.signal.aborted) {
          console.error("[api/chat] stream error:", err);
          controller.enqueue(encoder.encode(ERROR_TEXT));
        }
      } finally {
        controller.close();
      }
    },
    cancel() {
      upstream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
