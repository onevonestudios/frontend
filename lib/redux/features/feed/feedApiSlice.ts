import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface FeedItem {
    id: string;
    type: "PLAYER_MATCH" | "LEAGUE_UPDATE";
    title: string;
    body: string;
    linkUrl: string;
    createdAt: string;
    metadata: Record<string, unknown>;
}

export const feedApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getFeed: builder.query<FeedItem[], { limit?: number } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.limit) {
                    searchParams.append("limit", params.limit.toString());
                }
                const query = searchParams.toString();
                return `/feed${query ? `?${query}` : ""}`;
            },
            transformResponse: transformResponse<FeedItem[]>,
            providesTags: ["Feed"],
        }),
    }),
});

export const { useGetFeedQuery } = feedApiSlice;
