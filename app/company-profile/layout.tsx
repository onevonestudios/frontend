import type { Metadata } from "next";
import type { ReactNode } from "react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Company Profile",
  description:
    "oneVoneStudios — tiered FC competition, structured leagues, and professional tournament infrastructure.",
  path: "/company-profile",
  keywords: ["esports company", "FC gaming platform", "football esports organisation"],
  ogImageAlt: "oneVoneStudios — Company Profile",
});

export default function CompanyProfileLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
