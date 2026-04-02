import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Competition Rules",
  description:
    "Review oneVoneStudios competition rules, fair-play standards, and operational policies for competitive 1v1 football play.",
  path: "/rules",
  keywords: ["competition rules", "fair play rules", "football esports policy"],
});

export default function RulesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
