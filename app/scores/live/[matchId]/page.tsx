import type { Metadata } from "next";
import { createNoIndexMetadata } from "@/lib/seo";
import SpectatorLiveWatchClient from "./SpectatorLiveWatchClient";

export const metadata: Metadata = createNoIndexMetadata(
  "Live Match",
  "Watch this live 1v1 football match on oneVoneStudios."
);

export default function SpectatorLiveWatchPage() {
  return <SpectatorLiveWatchClient />;
}
