import { apiSlice, transformResponse } from "../../api/apiSlice";

export type PublicLiveStreamFeaturedEmbed = {
    type: "twitch" | "youtube" | null;
    twitchChannel: string | null;
    youtubeVideoId: string | null;
    youtubeChannelId: string | null;
};

export type PublicLiveStreamItem = {
    matchId: string;
    matchStatus: string;
    roomStatus: string;
    roomStreamPhase: string;
    scheduledDate: string;
    league: { id: string; name: string; slug: string };
    seasonName: string | null;
    player1: { id: string; displayName: string };
    player2: { id: string; displayName: string };
    player1Live: boolean;
    player2Live: boolean;
    featuredEmbed: PublicLiveStreamFeaturedEmbed;
};

export type PublicVodItem = {
    id: string;
    streamUrl: string;
    platform: string;
    streamStartedAt: string | null;
    streamEndedAt: string | null;
    broadcasterDisplayName: string | null;
    matchId: string;
    league: { id: string; name: string; slug: string };
    seasonName: string | null;
    player1: { displayName: string };
    player2: { displayName: string };
};

export const publicStreamsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPublicLiveStreams: builder.query<PublicLiveStreamItem[], void>({
            query: () => "/streams/live",
            transformResponse,
        }),
        getPublicVodStreams: builder.query<PublicVodItem[], number | void>({
            query: (limit) => ({
                url: "/streams/vod",
                params: typeof limit === "number" && limit > 0 ? { limit } : undefined,
            }),
            transformResponse,
        }),
    }),
});

export const { useGetPublicLiveStreamsQuery, useGetPublicVodStreamsQuery } = publicStreamsApiSlice;
