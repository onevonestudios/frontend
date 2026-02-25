import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface GameVersionDto {
    id: string;
    code: string;
    name: string;
    isActive: boolean;
    order: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateGameVersionBody {
    code: string;
    name: string;
    order?: number;
}

export interface UpdateGameVersionBody {
    name?: string;
    order?: number;
    isActive?: boolean;
}

export const gameVersionsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getGameVersions: builder.query<GameVersionDto[], { activeOnly?: boolean } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.activeOnly) searchParams.append('activeOnly', 'true');
                const q = searchParams.toString();
                return `/game-versions${q ? `?${q}` : ''}`;
            },
            transformResponse: transformResponse<GameVersionDto[]>,
            providesTags: (result) =>
                result
                    ? [
                          ...result.map(({ id }) => ({ type: 'GameVersions' as const, id })),
                          { type: 'GameVersions', id: 'LIST' },
                      ]
                    : [{ type: 'GameVersions', id: 'LIST' }],
        }),

        getActiveGameVersions: builder.query<GameVersionDto[], void>({
            query: () => '/game-versions/active',
            transformResponse: transformResponse<GameVersionDto[]>,
            providesTags: [{ type: 'GameVersions', id: 'ACTIVE' }],
        }),

        getGameVersionById: builder.query<GameVersionDto, string>({
            query: (id) => `/game-versions/${id}`,
            transformResponse: transformResponse<GameVersionDto>,
            providesTags: (_result, _err, id) => [{ type: 'GameVersions', id }],
        }),

        createGameVersion: builder.mutation<GameVersionDto, CreateGameVersionBody>({
            query: (body) => ({
                url: '/game-versions',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<GameVersionDto>,
            invalidatesTags: [{ type: 'GameVersions', id: 'LIST' }, { type: 'GameVersions', id: 'ACTIVE' }],
        }),

        updateGameVersion: builder.mutation<GameVersionDto, { id: string; body: UpdateGameVersionBody }>({
            query: ({ id, body }) => ({
                url: `/game-versions/${id}`,
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<GameVersionDto>,
            invalidatesTags: (_result, _err, { id }) => [
                { type: 'GameVersions', id },
                { type: 'GameVersions', id: 'LIST' },
                { type: 'GameVersions', id: 'ACTIVE' },
            ],
        }),
    }),
});

export const {
    useGetGameVersionsQuery,
    useGetActiveGameVersionsQuery,
    useGetGameVersionByIdQuery,
    useCreateGameVersionMutation,
    useUpdateGameVersionMutation,
} = gameVersionsApiSlice;
