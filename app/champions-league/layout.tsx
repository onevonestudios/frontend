import type { Metadata } from "next";
import { createPageMetadata, absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { SITE_CONFIG } from "@/lib/constants/site";

export const metadata: Metadata = createPageMetadata({
  title: "Champions League",
  description:
    "Follow the oneVoneStudios Champions League with live bracket progress, featured matches, and elite 1v1 football competition.",
  path: "/champions-league",
  keywords: ["champions league esports", "football bracket", "elite 1v1 competition"],
  ogImageAlt: "oneVoneStudios Champions League — Elite 1v1 Football Esports",
});

const sportsEventSchema = {
  "@context": "https://schema.org",
  "@type": "SportsEvent",
  name: `${SITE_CONFIG.name} Champions League`,
  description:
    "The premier knockout tournament on oneVoneStudios — featuring the top players from every division competing for the championship.",
  url: absoluteUrl("/champions-league"),
  sport: "Football",
  organizer: {
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: absoluteUrl("/"),
  },
  location: {
    "@type": "VirtualLocation",
    url: absoluteUrl("/champions-league"),
  },
};

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: absoluteUrl("/") },
  { name: "Champions League", url: absoluteUrl("/champions-league") },
]);

export default function ChampionsLeagueLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd data={[sportsEventSchema, breadcrumbSchema]} />
      {children}
    </>
  );
}
