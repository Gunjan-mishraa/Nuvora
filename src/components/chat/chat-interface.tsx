"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Send, Sparkles, RotateCcw, Square, Lightbulb, ChevronDown } from "lucide-react";
import { getChatProvider, type ChatMessage } from "@/lib/ai";
import { useChatStore, newId } from "@/lib/store/chat-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { QUESTION_GROUPS } from "@/lib/data/chat-questions";

const provider = getChatProvider();

export function ChatInterface() {
  const params = useSearchParams();
  const { messages, isStreaming, addMessage, appendToLast, setStreaming, reset } =
    useChatStore();

  const [input, setInput] = useState("");
  const [groupId, setGroupId] = useState(QUESTION_GROUPS[0].id);
  const [showQuick, setShowQuick] = useState(false);
  const group = QUESTION_GROUPS.find((g) => g.id === groupId) ?? QUESTION_GROUPS[0];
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
                Ask about layouts, palettes, styles, or budgets — or pick a question below to
                get started.
              </p>
            </div>
            <div className="w-full max-w-xl">
              <QuestionTabs active={group.id} onSelect={setGroupId} />
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {group.questions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="focus-ring rounded-lg border border-border bg-surface p-3 text-left text-sm transition-colors hover:border-primary/40 hover:bg-surface-muted"
                  >
                    {q}
                  </button>
                ))}
              </div>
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
        {!isEmpty && (
          <div className="mb-2">
            <button
              type="button"
              onClick={() => setShowQuick((v) => !v)}
              aria-expanded={showQuick}
              className="focus-ring inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <Lightbulb className="h-3.5 w-3.5" /> Quick questions
              <ChevronDown
                className={cn("h-3.5 w-3.5 transition-transform", showQuick && "rotate-180")}
              />
            </button>
            {showQuick && (
              <div className="mt-2 space-y-2">
                <QuestionTabs active={group.id} onSelect={setGroupId} />
                <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
                  {group.questions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => {
                        setShowQuick(false);
                        void send(q);
                      }}
                      className="focus-ring shrink-0 rounded-full border border-border bg-surface px-3 py-1.5 text-xs transition-colors hover:border-primary/40 hover:bg-surface-muted disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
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

function QuestionTabs({
  active,
  onSelect,
}: {
  active: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div role="tablist" aria-label="Question topics" className="flex flex-wrap justify-center gap-1.5">
      {QUESTION_GROUPS.map((g) => (
        <button
          key={g.id}
          type="button"
          role="tab"
          aria-selected={g.id === active}
          onClick={() => onSelect(g.id)}
          className={cn(
            "focus-ring rounded-full px-3 py-1 text-xs font-medium transition-colors",
            g.id === active
              ? "bg-primary text-primary-foreground"
              : "border border-border text-muted-foreground hover:bg-surface-muted",
          )}
        >
          {g.label}
        </button>
      ))}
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
        ) : isUser ? (
          message.content
        ) : (
          <FormattedText text={message.content} />
        )}
      </div>
    </div>
  );
}

/**
 * Models sometimes reply with light Markdown despite instructions. Render
 * **bold** as bold and drop heading hashes, so no stray symbols show up.
 */
function FormattedText({ text }: { text: string }) {
  const clean = text.replace(/^#{1,6}\s+/gm, "");
  const parts = clean.split(/(\*\*[^*\n]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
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
