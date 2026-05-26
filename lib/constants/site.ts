/**
 * Site-wide configuration and metadata
 */
/** Full-color wordmark (SVG); hosted on S3 */
export const BRAND_LOGO_URL =
    "https://onevonestudioss.s3.us-east-1.amazonaws.com/assets/onevone-studios-logo.svg" as const;

export const SITE_CONFIG = {
    name: "oneVoneStudios",
    description: "The premier platform for competitive EA Sports FC gaming. Built for pros, by pros.",
    tagline: "Level up your game and earn while you play.",
    copyright: `© ${new Date().getFullYear()} oneVoneStudios. All Rights Reserved.`,
    madeBy: "Made for the FC Community.",
} as const;

/**
 * External links. Replace with real URLs when available.
 */
export const EXTERNAL_LINKS = {
    support: "#",
    discord: process.env.NEXT_PUBLIC_COMMUNITY_URL || "#",
    x: "https://x.com/oneVonestudios",
    youtube: "https://www.youtube.com/@onevonestudios",
    twitch: "https://www.twitch.tv/onevonestudios",
    tiktok: "https://www.tiktok.com/@onevonestudios",
} as const;
