"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BudgetCategory =
  | "Furniture"
  | "Lighting"
  | "Decor"
  | "Materials"
  | "Appliances"
  | "Labor"
  | "Other";

export interface BudgetLine {
  id: string;
  name: string;
  category: BudgetCategory;
  qty: number;
  unitPrice: number;
}

interface BudgetState {
  budgetLimit: number;
  lines: BudgetLine[];
  setLimit: (limit: number) => void;
  addLine: (line: Omit<BudgetLine, "id">) => void;
  updateLine: (id: string, patch: Partial<Omit<BudgetLine, "id">>) => void;
  removeLine: (id: string) => void;
  clear: () => void;
}

export const BUDGET_CATEGORIES: BudgetCategory[] = [
  "Furniture",
  "Lighting",
  "Decor",
  "Materials",
  "Appliances",
  "Labor",
  "Other",
];

let counter = 0;
const uid = () => `line-${Date.now().toString(36)}-${(counter++).toString(36)}`;

const SEED: BudgetLine[] = [
  { id: uid(), name: "Sofa", category: "Furniture", qty: 1, unitPrice: 34999 },
  { id: uid(), name: "Coffee table", category: "Furniture", qty: 1, unitPrice: 6999 },
  { id: uid(), name: "Floor lamp", category: "Lighting", qty: 2, unitPrice: 2999 },
  { id: uid(), name: "Area rug", category: "Decor", qty: 1, unitPrice: 4999 },
  { id: uid(), name: "Wall paint", category: "Materials", qty: 3, unitPrice: 1499 },
];

export const useBudgetStore = create<BudgetState>()(
  persist(
    (set) => ({
      budgetLimit: 150000,
      lines: SEED,

      setLimit: (budgetLimit) => set({ budgetLimit: Math.max(0, budgetLimit) }),

      addLine: (line) =>
        set((s) => ({ lines: [...s.lines, { ...line, id: uid() }] })),

      updateLine: (id, patch) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        })),

      removeLine: (id) =>
        set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),

      clear: () => set({ lines: [] }),
    }),
    { name: "nuvora-budget", version: 2 },
  ),
);
