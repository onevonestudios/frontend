import type { Metadata } from "next";
import { EXTERNAL_LINKS, SITE_CONFIG } from "@/lib/constants/site";

const DEFAULT_SITE_URL = "https://onevonestudios.com";

/** Static homepage screenshot in `public/` — used for Open Graph, Twitter, WhatsApp, etc. */
const DEFAULT_OG_IMAGE_PATH = "/homepage-social.png";
const DEFAULT_TWITTER_IMAGE_PATH = "/homepage-social.png";

/** Actual pixel size of `homepage-social.png` (keep in sync if you replace the asset). */
const DEFAULT_SOCIAL_IMAGE_WIDTH = 3022;
const DEFAULT_SOCIAL_IMAGE_HEIGHT = 1652;

// ─── JSON-LD schema types ────────────────────────────────────────────────────

export type JsonLdObject = Record<string, unknown>;

export function buildOrganizationSchema(): JsonLdObject {
  const siteUrl = getSiteUrl().toString();
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "SportsOrganization"],
    name: SITE_CONFIG.name,
    url: siteUrl,
    description: SITE_CONFIG.description,
    logo: {
      "@type": "ImageObject",
      url: new URL("/onevone-studios-logo.svg", siteUrl).toString(),
    },
    sport: "Football",
    sameAs: [
      EXTERNAL_LINKS.x,
      EXTERNAL_LINKS.youtube,
      EXTERNAL_LINKS.twitch,
      EXTERNAL_LINKS.tiktok,
    ].filter((link) => link && link !== "#"),
  };
}

export function buildWebSiteSchema(): JsonLdObject {
  const siteUrl = getSiteUrl().toString();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: siteUrl,
    description: SITE_CONFIG.description,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}scores?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export const SEO_KEYWORDS = [
  "oneVoneStudios",
  "1v1 football esports",
  "EA Sports FC tournaments",
  "FC tournaments",
  "online football leagues",
  "esports platform",
  "competitive gaming",
  "football gaming tournaments",
  "skill-based gaming",
  "live esports scores",
] as const;

function withProtocol(url: string) {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `https://${url}`;
}

function normalizePath(pathname: string) {
  if (!pathname) {
    return "/";
  }

  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

function uniqueKeywords(keywords: readonly string[]) {
  return Array.from(new Set(keywords));
}

export function getSiteUrl() {
  const rawSiteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    DEFAULT_SITE_URL;

  return new URL(withProtocol(rawSiteUrl));
}

export function absoluteUrl(pathname = "/") {
  return new URL(normalizePath(pathname), getSiteUrl()).toString();
}

function getRobots(noIndex: boolean): Metadata["robots"] {
  if (noIndex) {
    return {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    };
  }

  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
  imagePath?: string;
  ogImageAlt?: string;
};

export function createPageMetadata({
  title,
  description,
  path = "/",
  keywords = [],
  noIndex = false,
  imagePath = DEFAULT_OG_IMAGE_PATH,
  ogImageAlt,
}: PageMetadataOptions): Metadata {
  const canonicalPath = normalizePath(path);
  const socialImage = absoluteUrl(imagePath);
  const imageAlt = ogImageAlt ?? `${title} | ${SITE_CONFIG.name}`;

  return {
    title,
    description,
    keywords: uniqueKeywords([...SEO_KEYWORDS, ...keywords]),
    alternates: {
      canonical: canonicalPath,
    },
    robots: getRobots(noIndex),
    openGraph: {
      title,
      description,
      url: absoluteUrl(canonicalPath),
      siteName: SITE_CONFIG.name,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: socialImage,
          width: DEFAULT_SOCIAL_IMAGE_WIDTH,
          height: DEFAULT_SOCIAL_IMAGE_HEIGHT,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@oneVonestudios",
      site: "@oneVonestudios",
      images: [{ url: socialImage, alt: imageAlt }],
    },
  };
}

export function createNoIndexMetadata(
  title: string,
  description: string = SITE_CONFIG.description
) {
  return createPageMetadata({
    title,
    description,
    noIndex: true,
  });
}

export const ROOT_METADATA: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: SITE_CONFIG.name,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.name,
  keywords: uniqueKeywords(SEO_KEYWORDS),
  authors: [
    {
      name: SITE_CONFIG.name,
      url: getSiteUrl().toString(),
    },
  ],
  creator: SITE_CONFIG.name,
  publisher: SITE_CONFIG.name,
  category: "gaming",
  classification: "Esports platform",
  alternates: {
    canonical: "/",
  },
  robots: getRobots(false),
  openGraph: {
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    url: absoluteUrl("/"),
    siteName: SITE_CONFIG.name,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: absoluteUrl(DEFAULT_OG_IMAGE_PATH),
        width: DEFAULT_SOCIAL_IMAGE_WIDTH,
        height: DEFAULT_SOCIAL_IMAGE_HEIGHT,
        alt: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    creator: "@oneVonestudios",
    site: "@oneVonestudios",
    images: [
      {
        url: absoluteUrl(DEFAULT_TWITTER_IMAGE_PATH),
        alt: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
      },
    ],
  },
  icons: {
    icon: [{ url: "/onevone-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const SITE_HOST = getSiteUrl().toString().replace(/\/$/, "");
export const SOCIAL_LINKS = {
  x: EXTERNAL_LINKS.x,
  youtube: EXTERNAL_LINKS.youtube,
  twitch: EXTERNAL_LINKS.twitch,
  tiktok: EXTERNAL_LINKS.tiktok,
} as const;
