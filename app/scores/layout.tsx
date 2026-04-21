import type { Metadata } from "next";
import { createPageMetadata, absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = createPageMetadata({
  title: "Live Scores",
  description:
    "View live match scores, recent results, and standings across oneVoneStudios football leagues and tournaments.",
  path: "/scores",
  keywords: ["live esports scores", "football match results", "tournament standings"],
  ogImageAlt: "oneVoneStudios Live Scores — Match results and standings",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: absoluteUrl("/") },
  { name: "Scores", url: absoluteUrl("/scores") },
]);

export default function ScoresLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />
      {children}
    </>
  );
}
