import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_HOST } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/dashboard/",
          "/auth/",
          "/onboarding/",
          "/signin",
          "/signup",
          "/forgot-password",
          "/reset-password",
          "/verify-email",
          "/verify-success",
          "/account-pending-deletion",
          "/wallet",
          "/profile",
          "/my-leagues",
          "/match-lobby",
          "/stats",
          "/support",
          "/getting-started",
          "/store",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_HOST,
  };
}
