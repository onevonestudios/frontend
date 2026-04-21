import type { Metadata } from "next";
import { createPageMetadata, absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = createPageMetadata({
  title: "How It Works",
  description:
    "Learn how oneVoneStudios takes players from signup to competitive 1v1 football leagues, tournament brackets, and prize opportunities.",
  path: "/how-it-works",
  keywords: ["how esports leagues work", "1v1 football tournaments", "competitive gaming guide"],
  ogImageAlt: "How oneVoneStudios works — from signup to competitive 1v1 leagues",
});

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How do I join a league on oneVoneStudios?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Sign up, connect your gaming accounts, and join an open league that matches your skill tier. You compete in regular 1v1 matches to earn points and climb the standings.",
      },
    },
    {
      "@type": "Question",
      name: "How does promotion and relegation work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "At the end of each season, top performers are promoted to a higher division and bottom performers are relegated to a lower division — just like professional football leagues.",
      },
    },
    {
      "@type": "Question",
      name: "How do I earn rewards on oneVoneStudios?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Win matches, climb the league table, and reach the Champions League to earn prize pool rewards. You can also earn revenue by streaming your gameplay live on Twitch or YouTube.",
      },
    },
    {
      "@type": "Question",
      name: "What game does oneVoneStudios support?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "oneVoneStudios is built around EA Sports FC, offering skill-based 1v1 competitive play across multiple divisions and tournaments.",
      },
    },
  ],
};

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", url: absoluteUrl("/") },
  { name: "How It Works", url: absoluteUrl("/how-it-works") },
]);

export default function HowItWorksLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd data={[faqSchema, breadcrumbSchema]} />
      {children}
    </>
  );
}
