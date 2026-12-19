import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/constants/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_CONFIG.name,
    short_name: "oneVone",
    description: SITE_CONFIG.description,
    start_url: "/",
    display: "standalone",
    background_color: "#050b17",
    theme_color: "#050b17",
    categories: ["sports", "games", "entertainment"],
    icons: [
      { src: "/onevone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/onevone-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/onevone-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
