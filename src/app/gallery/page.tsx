import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { GalleryGrid } from "@/components/gallery/gallery-grid";

export const metadata: Metadata = {
  title: "Inspiration Gallery",
  description:
    "Browse interior design inspiration across living rooms, bedrooms, kitchens, offices, bathrooms, and dining spaces.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        title="Inspiration"
        description="Real-world room ideas across every space and style. Filter by room, then jump straight into the editor or ask the AI."
      />
      <GalleryGrid />
    </>
  );
}
