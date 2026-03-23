import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface Achievement {
    code: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt: string;
}

export interface UserBadgeSummary {
    userId: string;
    badges: Array<{
        code: string;
        title: string;
        icon: string;
        unlockedAt: string;
    }>;
}

export const achievementsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getMyAchievements: builder.query<Achievement[], void>({
            query: () => "/achievements/me",
            transformResponse: transformResponse<Achievement[]>,
            providesTags: ["Achievements"],
        }),
        getUserAchievements: builder.query<Achievement[], string>({
            query: (userId) => `/achievements/users/${userId}`,
            transformResponse: transformResponse<Achievement[]>,
            providesTags: (_result, _error, userId) => [
                "Achievements",
                { type: "Achievements", id: userId },
            ],
        }),
        getAchievementBadges: builder.query<UserBadgeSummary[], string[]>({
            query: (userIds) => `/achievements/badges?ids=${encodeURIComponent(userIds.join(","))}`,
            transformResponse: transformResponse<UserBadgeSummary[]>,
            providesTags: ["Achievements"],
        }),
    }),
});

export const {
    useGetMyAchievementsQuery,
    useGetUserAchievementsQuery,
    useGetAchievementBadgesQuery,
} = achievementsApiSlice;
