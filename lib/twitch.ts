/** Twitch Creator Dashboard — Stream settings (VOD / store past broadcasts). */
export function twitchDashboardStreamSettingsUrl(twitchLogin: string): string {
  return `https://dashboard.twitch.tv/u/${encodeURIComponent(twitchLogin)}/settings/stream`;
}
