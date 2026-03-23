import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface FollowingPlayer {
    id: string;
    displayName: string;
    avatarUrl: string | null;
    skillTier: string;
    createdAt: string;
}

export interface FollowingLeague {
    id: string;
    name: string;
    divisionName: string | null;
    status: string;
    createdAt: string;
}

export interface FollowingSummary {
    followedPlayerIds: string[];
    followedLeagueIds: string[];
    players: FollowingPlayer[];
    leagues: FollowingLeague[];
}

export const followsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMyFollowing: builder.query<FollowingSummary, void>({
            query: () => "/follows/me",
            transformResponse: transformResponse<FollowingSummary>,
            providesTags: ["Follows"],
        }),
        followPlayer: builder.mutation<{ following: boolean }, string>({
            query: (userId) => ({
                url: `/follows/players/${userId}`,
                method: "POST",
            }),
            transformResponse: transformResponse<{ following: boolean }>,
            invalidatesTags: (_result, _error, userId) => [
                "Follows",
                "Feed",
                "Notifications",
                { type: "User", id: `public-${userId}` },
            ],
        }),
        unfollowPlayer: builder.mutation<{ following: boolean }, string>({
            query: (userId) => ({
                url: `/follows/players/${userId}`,
                method: "DELETE",
            }),
            transformResponse: transformResponse<{ following: boolean }>,
            invalidatesTags: (_result, _error, userId) => [
                "Follows",
                "Feed",
                "Notifications",
                { type: "User", id: `public-${userId}` },
            ],
        }),
        followLeague: builder.mutation<{ following: boolean }, string>({
            query: (leagueId) => ({
                url: `/follows/leagues/${leagueId}`,
                method: "POST",
            }),
            transformResponse: transformResponse<{ following: boolean }>,
            invalidatesTags: ["Follows", "Feed", "Announcements"],
        }),
        unfollowLeague: builder.mutation<{ following: boolean }, string>({
            query: (leagueId) => ({
                url: `/follows/leagues/${leagueId}`,
                method: "DELETE",
            }),
            transformResponse: transformResponse<{ following: boolean }>,
            invalidatesTags: ["Follows", "Feed", "Announcements"],
        }),
    }),
});

export const {
    useGetMyFollowingQuery,
    useFollowPlayerMutation,
    useUnfollowPlayerMutation,
    useFollowLeagueMutation,
    useUnfollowLeagueMutation,
} = followsApiSlice;
