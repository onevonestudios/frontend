import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Champions League",
  description:
    "Follow the oneVoneStudios Champions League with live bracket progress, featured matches, and elite 1v1 football competition.",
  path: "/champions-league",
  keywords: ["champions league esports", "football bracket", "elite 1v1 competition"],
});

export default function ChampionsLeagueLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
