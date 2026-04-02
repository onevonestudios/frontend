import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Competitive Leagues",
  description:
    "Browse active oneVoneStudios leagues, compare divisions, and find the right competitive 1v1 football tier for your skill level.",
  path: "/leagues",
  keywords: ["football esports leagues", "skill-based gaming leagues", "1v1 tournaments"],
});

export default function LeaguesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
