import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "How It Works",
  description:
    "Learn how oneVoneStudios takes players from signup to competitive 1v1 football leagues, tournament brackets, and prize opportunities.",
  path: "/how-it-works",
  keywords: ["how esports leagues work", "1v1 football tournaments", "competitive gaming guide"],
});

export default function HowItWorksLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
