"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChatMessage } from "@/lib/ai";

interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  addMessage: (msg: ChatMessage) => void;
  appendToLast: (chunk: string) => void;
  setStreaming: (streaming: boolean) => void;
  reset: () => void;
}

let counter = 0;
export const newId = () =>
  `msg-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      isStreaming: false,

      addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),

      appendToLast: (chunk) =>
        set((s) => {
          if (s.messages.length === 0) return s;
          const messages = s.messages.slice();
          const last = messages[messages.length - 1];
          messages[messages.length - 1] = {
            ...last,
            content: last.content + chunk,
          };
          return { messages };
        }),

      setStreaming: (isStreaming) => set({ isStreaming }),

      reset: () => set({ messages: [], isStreaming: false }),
    }),
    {
      name: "nuvora-chat",
      partialize: (s) => ({ messages: s.messages }),
    },
  ),
);
