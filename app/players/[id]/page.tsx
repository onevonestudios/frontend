import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import PublicPlayerPageClient from "./PublicPlayerPageClient";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return createPageMetadata({
    title: "Player Profile",
    description:
      "View competitive stats, achievements, and match history for this oneVoneStudios player.",
    path: `/players/${id}`,
    keywords: ["player profile", "esports stats", "FC player ranking"],
    ogImageAlt: "oneVoneStudios Player Profile — Stats, achievements and match history",
  });
}

export default function PublicPlayerPage() {
  return <PublicPlayerPageClient />;
}
