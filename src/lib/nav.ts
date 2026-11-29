import type { LucideIcon } from "lucide-react";
import {
  Bot,
  LayoutDashboard,
  Wallet,
  Palette,
  Images,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
}

/** Primary feature navigation — shared by header, mobile menu, and footer. */
export const NAV_ITEMS: NavItem[] = [
  {
    label: "AI Chatbot",
    href: "/chat",
    icon: Bot,
    description: "Ask for design advice or generate room visuals.",
  },
  {
    label: "Room Editor",
    href: "/editor",
    icon: LayoutDashboard,
    description: "Drag, drop, and arrange furniture in 2D and 3D.",
  },
  {
    label: "Palettes & Themes",
    href: "/palettes",
    icon: Palette,
    description: "Curated color palettes and interior style themes.",
  },
  {
    label: "Budget Planner",
    href: "/budget",
    icon: Wallet,
    description: "Track spending across furniture and materials.",
  },
  {
    label: "Inspiration",
    href: "/gallery",
    icon: Images,
    description: "Browse rooms for bedroom, kitchen, living, office.",
  },
];
