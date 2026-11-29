import type { ChatMessage, DesignChatProvider } from "./types";
import { MockDesignProvider } from "./mock-provider";

/**
 * Talks to our own /api/chat route (the API key never reaches the browser).
 * If the server has no key configured (503) or is unreachable, it quietly falls
 * back to the built-in demo assistant so the page keeps working.
 */
export class LiveDesignProvider implements DesignChatProvider {
  readonly name = "Nuvora Assistant";
  readonly isLive = true;
  private fallback = new MockDesignProvider();

  async *streamReply(history: ChatMessage[], signal?: AbortSignal): AsyncIterable<string> {
    let res: Response;
    try {
      res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
        signal,
      });
    } catch (err) {
      if (signal?.aborted) return;
      yield* this.fallback.streamReply(history);
      void err;
      return;
    }

    if (res.status === 503) {
      yield* this.fallback.streamReply(history);
      return;
    }
    if (res.status === 429) {
      throw new Error("You're sending messages too quickly. Please wait a minute.");
    }
    if (!res.ok || !res.body) {
      throw new Error("The assistant is unavailable right now. Please try again.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      yield decoder.decode(value, { stream: true });
    }
  }
}
