import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Join the Waitlist",
  description:
    "Get early access to oneVoneStudios and be first in line for upcoming 1v1 football leagues, tournaments, and rewards.",
  path: "/waitlist",
  keywords: ["esports waitlist", "early access football gaming", "1v1 gaming beta"],
});

export default function WaitlistLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
