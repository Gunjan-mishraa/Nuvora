import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PalettesExplorer } from "@/components/palettes/palettes-explorer";

export const metadata: Metadata = {
  title: "Palettes & Themes",
  description:
    "Browse curated interior design themes and color palettes — Scandinavian, Industrial, Bohemian, Modern, Minimalist, and more.",
};

export default function PalettesPage() {
  return (
    <>
      <PageHeader
        title="Palettes & Themes"
        description="Curated interior styles with ready-to-use color palettes. Search by mood, color, or material."
      />
      <Suspense fallback={null}>
        <PalettesExplorer />
      </Suspense>
    </>
  );
}
