import type { DesignChatProvider } from "./types";
import { LiveDesignProvider } from "./live-provider";

export type { ChatMessage, ChatRole, DesignChatProvider } from "./types";

/**
 * Returns the active chat provider. It always calls /api/chat; that route uses
 * ANTHROPIC_API_KEY when set, and the provider falls back to the offline demo
 * assistant when the server reports no key (HTTP 503).
 */
export function getChatProvider(): DesignChatProvider {
  return new LiveDesignProvider();
}
