import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Terms of Service",
  description:
    "Review the oneVoneStudios Terms of Service covering eligibility, fair play, winnings, and platform conduct.",
  path: "/terms",
  keywords: ["terms of service", "esports rules", "skill-based gaming terms"],
});

export default function TermsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
