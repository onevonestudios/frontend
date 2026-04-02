import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Pilot Program",
  description:
    "Apply for the oneVoneStudios pilot program and help shape the future of competitive 1v1 football esports.",
  path: "/pilot",
  keywords: ["esports pilot program", "football gaming pilot", "oneVoneStudios beta"],
});

export default function PilotLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
