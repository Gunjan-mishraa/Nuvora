import type { ChatMessage, DesignChatProvider } from "./types";
import { THEMES } from "@/lib/data/themes";

/**
 * Rule-based stand-in for a real design assistant. It inspects the latest user
 * message for keywords (rooms, styles, budget, color) and composes a helpful,
 * on-brand reply. Swap this out for a network-backed provider without touching
 * the UI — both satisfy `DesignChatProvider`.
 */
export class MockDesignProvider implements DesignChatProvider {
  readonly name = "Nuvora Assistant (demo)";
  readonly isLive = false;

  async *streamReply(history: ChatMessage[]): AsyncIterable<string> {
    const last = [...history].reverse().find((m) => m.role === "user");
    const reply = composeReply(last?.content ?? "");
    // Emit word-by-word with small delays for a natural streaming feel.
    const tokens = reply.split(/(\s+)/);
    for (const token of tokens) {
      await delay(18 + Math.random() * 40);
      yield token;
    }
  }
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

const ROOMS = ["living room", "bedroom", "kitchen", "office", "bathroom", "dining"];

function composeReply(input: string): string {
  const text = input.toLowerCase();

  if (!text.trim()) {
    return "Tell me about the space you're working on — the room, your style, and any budget in mind — and I'll suggest a direction.";
  }

  const matchedTheme = THEMES.find(
    (t) => text.includes(t.name.toLowerCase()) || t.tags.some((tag) => text.includes(tag)),
  );
  const matchedRoom = ROOMS.find((r) => text.includes(r));

  if (text.includes("budget") || /₹|\brs\b|rupee|\bcost\b|\bcheap\b|\bafford/.test(text)) {
    return [
      "Smart to start with the budget. A reliable split for a full room refresh:",
      "",
      "• Furniture — about 50% (anchor pieces like a sofa or bed)",
      "• Lighting — 10% (layer ambient, task, and accent)",
      "• Decor & textiles — 15% (rugs, cushions, art)",
      "• Materials & paint — 15%",
      "• Contingency — 10% (always leave a buffer)",
      "",
      "Open the Budget Planner to track this by category, then add pieces from the Room Editor to see the running total.",
    ].join("\n");
  }

  if (text.includes("color") || text.includes("colour") || text.includes("palette")) {
    const theme = matchedTheme ?? THEMES[0];
    return [
      `For a ${theme.name.toLowerCase()} feel, I'd build around this palette:`,
      "",
      theme.palette.map((c) => `• ${c}`).join("\n"),
      "",
      `Keep the two lightest tones on walls and large surfaces, mid-tones for furniture, and the darkest as a grounding accent. ${theme.tagline}. You can copy any of these hex codes on the Palettes page.`,
    ].join("\n");
  }

  if (matchedTheme && matchedRoom) {
    return [
      `A ${matchedTheme.name} ${matchedRoom} is a lovely combination. ${matchedTheme.description}`,
      "",
      `Signature materials to lean on: ${matchedTheme.materials.join(", ")}.`,
      "",
      `Start in the Room Editor, set your dimensions, then drop in the key pieces. Want me to suggest a furniture list for this ${matchedRoom}?`,
    ].join("\n");
  }

  if (matchedTheme) {
    return `${matchedTheme.name} — great choice. ${matchedTheme.description}\n\nWhich room are you styling? I can tailor a furniture and color plan to the space.`;
  }

  if (matchedRoom) {
    return [
      `Let's design your ${matchedRoom}. A few quick questions to point you in the right direction:`,
      "",
      "1. What style speaks to you — Scandinavian, Modern, Bohemian, Industrial, something else?",
      "2. Roughly what size is the space?",
      "3. Do you have a budget range?",
      "",
      `Once I know your style, I can suggest a palette and a starter furniture layout you can build in the Room Editor.`,
    ].join("\n");
  }

  if (/\b(hi|hello|hey)\b/.test(text)) {
    return "Hey! I'm your design assistant. Tell me what you're working on — a room, a style you love, or a budget — and we'll shape a plan together.";
  }

  return [
    "I can help with layouts, color palettes, style direction, and budgets.",
    "",
    "Try something like:",
    "• \"Design a cozy Scandinavian bedroom\"",
    "• \"What colors work for a small living room?\"",
    "• \"Help me plan a ₹2,50,000 kitchen refresh\"",
  ].join("\n");
}
