"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Send, Sparkles, RotateCcw, Square } from "lucide-react";
import { getChatProvider, type ChatMessage } from "@/lib/ai";
import { useChatStore, newId } from "@/lib/store/chat-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Design a cozy Scandinavian bedroom",
  "What colors suit a small living room?",
  "Plan a ₹2,50,000 kitchen refresh",
  "Bohemian style ideas for a home office",
];

const provider = getChatProvider();

export function ChatInterface() {
  const params = useSearchParams();
  const { messages, isStreaming, addMessage, appendToLast, setStreaming, reset } =
    useChatStore();

  const [input, setInput] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const prefillHandled = useRef(false);

  const scrollToBottom = useCallback(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, []);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || isStreaming) return;

      const userMsg: ChatMessage = {
        id: newId(),
        role: "user",
        content,
        createdAt: Date.now(),
      };
      addMessage(userMsg);
      setInput("");

      const assistantMsg: ChatMessage = {
        id: newId(),
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };
      addMessage(assistantMsg);

      setStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      // Build history including the user turn (exclude the empty assistant msg).
      const history = [...useChatStore.getState().messages].filter(
        (m) => m.id !== assistantMsg.id,
      );

      try {
        for await (const chunk of provider.streamReply(history, controller.signal)) {
          if (controller.signal.aborted) break;
          appendToLast(chunk);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          const msg = err instanceof Error ? err.message : "Something went wrong.";
          appendToLast(msg);
        }
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [addMessage, appendToLast, isStreaming, setStreaming],
  );

  // Prefill from ?prompt= (e.g. deep link from the gallery) — once.
  useEffect(() => {
    if (prefillHandled.current) return;
    prefillHandled.current = true;
    const prompt = params.get("prompt");
    if (prompt) queueMicrotask(() => void send(prompt));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const stop = () => abortRef.current?.abort();

  const isEmpty = messages.length === 0;

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] w-full max-w-3xl flex-col">
      {/* Messages */}
      <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto px-4 py-6">
        {isEmpty ? (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold">
                Your design assistant
              </h2>
              <p className="mt-2 max-w-md text-muted-foreground">
                Ask about layouts, palettes, styles, or budgets. This demo runs a
                built-in assistant — no account needed.
              </p>
            </div>
            <div className="grid w-full max-w-xl gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="focus-ring rounded-lg border border-border bg-surface p-3 text-left text-sm transition-colors hover:border-primary/40 hover:bg-surface-muted"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} streaming={isStreaming} />
            ))}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-border bg-surface/80 px-4 py-3 backdrop-blur">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            placeholder="Describe your space or ask a design question…"
            className="scrollbar-thin focus-ring max-h-32 min-h-[2.75rem] flex-1 resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm"
          />
          {isStreaming ? (
            <Button type="button" variant="outline" size="icon-lg" onClick={stop}>
              <Square className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" size="icon-lg" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          )}
          {!isEmpty && (
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              onClick={reset}
              title="Clear conversation"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </form>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {provider.name} · AI suggestions are a starting point — verify prices and measurements
        </p>
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  streaming,
}: {
  message: ChatMessage;
  streaming: boolean;
}) {
  const isUser = message.role === "user";
  const isEmptyAssistant = !isUser && message.content === "";
  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-surface-muted text-foreground",
        )}
      >
        {isEmptyAssistant && streaming ? (
          <span className="inline-flex gap-1">
            <Dot /> <Dot delay={0.15} /> <Dot delay={0.3} />
          </span>
        ) : (
          message.content
        )}
      </div>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className="inline-block h-2 w-2 animate-bounce rounded-full bg-muted-foreground/60"
      style={{ animationDelay: `${delay}s` }}
    />
  );
}
