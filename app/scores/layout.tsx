import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Live Scores",
  description:
    "View live match scores, recent results, and standings across oneVoneStudios football leagues and tournaments.",
  path: "/scores",
  keywords: ["live esports scores", "football match results", "tournament standings"],
});

export default function ScoresLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
