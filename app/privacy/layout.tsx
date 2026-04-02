import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "Read how oneVoneStudios collects, uses, and protects personal data for competitive gaming, payouts, and platform security.",
  path: "/privacy",
  keywords: ["privacy policy", "gaming privacy", "data protection esports"],
});

export default function PrivacyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
