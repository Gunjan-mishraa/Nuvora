/** Shared AI types. Kept provider-agnostic so the mock and a future real
 * backend (OpenAI, Anthropic, etc.) implement the same contract. */

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
}

export interface DesignChatProvider {
  /** Human-readable provider name, shown in the UI. */
  readonly name: string;
  /** True when backed by a real model; false for the built-in mock. */
  readonly isLive: boolean;
  /**
   * Stream a reply to the conversation. Yields incremental text chunks so the
   * UI can render a typewriter effect. History excludes the pending reply.
   */
  streamReply(
    history: ChatMessage[],
    signal?: AbortSignal,
  ): AsyncIterable<string>;
}
