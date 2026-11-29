import { Suspense } from "react";
import type { Metadata } from "next";
import { ChatInterface } from "@/components/chat/chat-interface";

export const metadata: Metadata = {
  title: "AI Design Assistant",
  description:
    "Chat with Nuvora's AI design assistant for layout ideas, color palettes, style direction, and budgeting help.",
};

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatInterface />
    </Suspense>
  );
}
