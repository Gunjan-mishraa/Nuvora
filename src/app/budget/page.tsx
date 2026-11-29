import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { BudgetPlanner } from "@/components/budget/budget-planner";

export const metadata: Metadata = {
  title: "Budget Planner",
  description:
    "Plan and track your interior design budget across furniture, lighting, decor, materials, and labor.",
};

export default function BudgetPage() {
  return (
    <>
      <PageHeader
        title="Budget Planner"
        description="Track spending by category and stay on target. Your budget saves automatically in this browser."
      />
      <BudgetPlanner />
    </>
  );
}
