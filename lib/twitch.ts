/** Twitch Creator Dashboard — Stream settings (VOD / store past broadcasts). */
export function twitchDashboardStreamSettingsUrl(twitchLogin: string): string {
  const normalized = twitchLogin
    .trim()
    .replace(/^@+/, "")
    // Defensively strip URL-hostile chars; Twitch logins are [a-z0-9_].
    .replace(/[^a-zA-Z0-9_]/g, "");

  // If the login is missing/invalid, fall back to the generic stream-settings
  // route (works for signed-in users) instead of producing a broken /u// URL.
  if (!normalized) {
    return "https://dashboard.twitch.tv/settings/stream";
  }

  return `https://dashboard.twitch.tv/u/${encodeURIComponent(normalized)}/settings/stream`;
}
