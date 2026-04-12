import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Company profile | oneVoneStudios",
  description:
    "oneVoneStudios — tiered FC competition, structured leagues, and professional tournament infrastructure.",
};

export default function CompanyProfileLayout({ children }: Readonly<{ children: ReactNode }>) {
  return children;
}
