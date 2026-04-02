import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Champions League Bracket",
  description:
    "Track the oneVoneStudios Champions League bracket, upcoming rounds, and results from each stage of the competition.",
  path: "/champions-league/bracket",
  keywords: ["esports bracket", "football tournament bracket", "champions league results"],
});

export default function ChampionsLeagueBracketLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
