import type { Metadata } from "next";
import { createPageMetadata, absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { SITE_CONFIG } from "@/lib/constants/site";

export const metadata: Metadata = createPageMetadata({
  title: "Competitive Leagues",
  description:
    "Browse active oneVoneStudios leagues, compare divisions, and find the right competitive 1v1 football tier for your skill level.",
  path: "/leagues",
  keywords: ["football esports leagues", "skill-based gaming leagues", "1v1 tournaments"],
  ogImageAlt: "oneVoneStudios Competitive Leagues — Find your division",
});

const leaguesCollectionSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: `${SITE_CONFIG.name} Competitive Leagues`,
  description:
    "Skill-tiered 1v1 football leagues with promotion, relegation, and prize opportunities.",
  url: absoluteUrl("/leagues"),
  itemListOrder: "https://schema.org/ItemListOrderDescending",
};

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: absoluteUrl("/") },
  { name: "Leagues", url: absoluteUrl("/leagues") },
]);

export default function LeaguesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd data={[leaguesCollectionSchema, breadcrumbSchema]} />
      {children}
    </>
  );
}
