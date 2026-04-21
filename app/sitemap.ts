import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

const now = new Date();

const routes: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/how-it-works", changeFrequency: "monthly", priority: 0.9 },
  { path: "/leagues", changeFrequency: "daily", priority: 0.9 },
  { path: "/champions-league", changeFrequency: "daily", priority: 0.9 },
  { path: "/champions-league/bracket", changeFrequency: "daily", priority: 0.85 },
  { path: "/scores", changeFrequency: "hourly", priority: 0.85 },
  { path: "/watch", changeFrequency: "daily", priority: 0.8 },
  { path: "/community", changeFrequency: "weekly", priority: 0.75 },
  { path: "/waitlist", changeFrequency: "weekly", priority: 0.8 },
  { path: "/pilot", changeFrequency: "weekly", priority: 0.75 },
  { path: "/rules", changeFrequency: "monthly", priority: 0.7 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.5 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
