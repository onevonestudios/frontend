import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";
import WatchStreamsClient from "./WatchStreamsClient";

export const metadata: Metadata = createPageMetadata({
    title: "Live Streams & VOD | Watch Competitive 1v1 Matches",
    description:
        "Watch live Twitch and YouTube gameplay from official oneVoneStudios league matches, plus on-demand recordings when available.",
    path: "/watch",
    keywords: [
        "live FC streams",
        "1v1 football esports live",
        "competitive FC Twitch",
        "league match streams",
        "oneVoneStudios watch",
    ],
});

export default function WatchPage() {
    return <WatchStreamsClient />;
}
