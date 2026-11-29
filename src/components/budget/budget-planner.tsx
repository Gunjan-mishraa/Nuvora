"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  useBudgetStore,
  BUDGET_CATEGORIES,
  type BudgetCategory,
} from "@/lib/store/budget-store";
import { Container } from "@/components/ui/container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DonutChart } from "@/components/budget/donut-chart";
import { formatCurrency, cn } from "@/lib/utils";

const CATEGORY_COLORS: Record<BudgetCategory, string> = {
  Furniture: "#C86B4A",
  Lighting: "#E4B363",
  Decor: "#5E8B8B",
  Materials: "#8C7B6B",
  Appliances: "#6B8E7B",
  Labor: "#5D5048",
  Other: "#A8A29E",
};

export function BudgetPlanner() {
  const { budgetLimit, lines, setLimit, addLine, updateLine, removeLine } =
    useBudgetStore();

  const [draft, setDraft] = useState({
    name: "",
    category: "Furniture" as BudgetCategory,
    qty: 1,
    unitPrice: 0,
  });

  const total = useMemo(
    () => lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0),
    [lines],
  );

  const byCategory = useMemo(() => {
    const map = new Map<BudgetCategory, number>();
    for (const l of lines) {
      map.set(l.category, (map.get(l.category) ?? 0) + l.qty * l.unitPrice);
    }
    return BUDGET_CATEGORIES.map((c) => ({
      label: c,
      value: map.get(c) ?? 0,
      color: CATEGORY_COLORS[c],
    })).filter((d) => d.value > 0);
  }, [lines]);

  const remaining = budgetLimit - total;
  const overBudget = remaining < 0;
  const pct = budgetLimit > 0 ? Math.min((total / budgetLimit) * 100, 100) : 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) return;
    addLine(draft);
    setDraft({ name: "", category: draft.category, qty: 1, unitPrice: 0 });
  };

  return (
    <Container className="grid gap-6 py-10 lg:grid-cols-[1fr_340px]">
      {/* Line items */}
      <div className="order-2 space-y-6 lg:order-1">
        {/* Add form */}
        <Card>
          <CardHeader>
            <CardTitle>Add an item</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_140px_90px_120px_auto]">
              <Input
                placeholder="Item name"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                aria-label="Item name"
              />
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value as BudgetCategory })
                }
                aria-label="Category"
                className="focus-ring h-11 rounded-lg border border-input bg-surface px-3 text-sm"
              >
                {BUDGET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <Input
                type="number"
                min={1}
                value={draft.qty}
                onChange={(e) =>
                  setDraft({ ...draft, qty: Math.max(1, Number(e.target.value)) })
                }
                aria-label="Quantity"
              />
              <Input
                type="number"
                min={0}
                value={draft.unitPrice}
                onChange={(e) =>
                  setDraft({ ...draft, unitPrice: Math.max(0, Number(e.target.value)) })
                }
                aria-label="Unit price"
              />
              <Button type="submit" size="md">
                <Plus className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="p-4 font-medium">Item</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 text-right font-medium">Qty</th>
                  <th className="p-4 text-right font-medium">Unit</th>
                  <th className="p-4 text-right font-medium">Total</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                {lines.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No items yet. Add your first line above.
                    </td>
                  </tr>
                ) : (
                  lines.map((l) => (
                    <tr
                      key={l.id}
                      className="border-b border-border/60 last:border-0"
                    >
                      <td className="p-4 font-medium">{l.name}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: CATEGORY_COLORS[l.category] }}
                          />
                          {l.category}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <input
                          type="number"
                          min={1}
                          value={l.qty}
                          onChange={(e) =>
                            updateLine(l.id, {
                              qty: Math.max(1, Number(e.target.value)),
                            })
                          }
                          className="focus-ring w-16 rounded-md border border-input bg-surface px-2 py-1 text-right"
                        />
                      </td>
                      <td className="p-4 text-right text-muted-foreground">
                        {formatCurrency(l.unitPrice)}
                      </td>
                      <td className="p-4 text-right font-semibold">
                        {formatCurrency(l.qty * l.unitPrice)}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => removeLine(l.id)}
                          aria-label={`Remove ${l.name}`}
                          className="focus-ring rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Summary sidebar */}
      <div className="order-1 lg:order-2">
        <div className="space-y-6 lg:sticky lg:top-20">
          <Card>
            <CardHeader>
              <CardTitle>Budget</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="block space-y-1">
                <span className="text-xs text-muted-foreground">Total budget</span>
                <Input
                  type="number"
                  min={0}
                  step={100}
                  value={budgetLimit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                />
              </label>

              <div className="flex flex-col items-center gap-4 py-2">
                <div className="relative grid place-items-center">
                  <DonutChart data={byCategory} />
                  <div className="absolute flex flex-col items-center">
                    <span className="text-xs text-muted-foreground">Spent</span>
                    <span className="font-display text-xl font-semibold">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      overBudget ? "bg-destructive" : "bg-primary",
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {formatCurrency(total)} of {formatCurrency(budgetLimit)}
                  </span>
                  <span
                    className={cn(
                      "font-medium",
                      overBudget ? "text-destructive" : "text-success",
                    )}
                  >
                    {overBudget ? "-" : ""}
                    {formatCurrency(Math.abs(remaining))}{" "}
                    {overBudget ? "over" : "left"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category legend */}
          {byCategory.length > 0 && (
            <Card>
              <CardContent className="space-y-2 pt-6">
                {byCategory.map((c) => (
                  <div
                    key={c.label}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: c.color }}
                      />
                      {c.label}
                    </span>
                    <span className="font-medium">{formatCurrency(c.value)}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Container>
  );
}
