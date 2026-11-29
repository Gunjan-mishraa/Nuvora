import Anthropic from "@anthropic-ai/sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5";

const SYSTEM = `You are Nuvora's interior design assistant. Give practical, specific advice
on room layouts, color palettes, materials, lighting and budgets. Use Indian rupees (INR)
for prices. Be warm and concise (usually under 200 words). Use short paragraphs or simple
bullet lists. If the user asks about something unrelated to interiors, gently steer back.`;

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

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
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
  let messages = (payload.messages ?? [])
    .slice(-20)
    .map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: String(m.content ?? "").slice(0, 4000).trim(),
    }))
    .filter((m) => m.content.length > 0);

  // The API requires the conversation to start with a user turn.
  while (messages.length && messages[0].role !== "user") messages = messages.slice(1);
  if (messages.length === 0) return new Response("No message provided.", { status: 400 });

  const client = new Anthropic({ apiKey });
  const stream = client.messages.stream(
    { model: MODEL, max_tokens: 1000, system: SYSTEM, messages },
    { signal: req.signal },
  );

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
      } catch (err) {
        console.error("[api/chat] stream error:", err);
        controller.enqueue(encoder.encode("\n\n(Sorry — the assistant hit an error. Please try again.)"));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
