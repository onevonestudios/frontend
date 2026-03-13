import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface DivisionDto {
    id: string;
    name: string;
    description: string | null;
    order: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    _count?: {
        leagues: number;
    };
}

export interface CreateDivisionBody {
    name: string;
    description?: string | null;
    order?: number;
}

export interface UpdateDivisionBody {
    name?: string;
    description?: string | null;
    order?: number;
    isActive?: boolean;
}

export const divisionsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getDivisionsAdmin: builder.query<DivisionDto[], { activeOnly?: boolean } | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();

                if (params?.activeOnly) {
                    searchParams.append("activeOnly", "true");
                }

                const queryString = searchParams.toString();
                return `/divisions${queryString ? `?${queryString}` : ""}`;
            },
            transformResponse: transformResponse<DivisionDto[]>,
            providesTags: (result) =>
                result
                    ? [
                        ...result.map(({ id }) => ({ type: "Divisions" as const, id })),
                        { type: "Divisions", id: "LIST" },
                    ]
                    : [{ type: "Divisions", id: "LIST" }],
        }),

        getDivisionById: builder.query<DivisionDto, string>({
            query: (id) => `/divisions/${id}`,
            transformResponse: transformResponse<DivisionDto>,
            providesTags: (_result, _err, id) => [{ type: "Divisions", id }],
        }),

        createDivision: builder.mutation<DivisionDto, CreateDivisionBody>({
            query: (body) => ({
                url: "/divisions",
                method: "POST",
                body,
            }),
            transformResponse: transformResponse<DivisionDto>,
            invalidatesTags: [{ type: "Divisions", id: "LIST" }, "Divisions"],
        }),

        updateDivision: builder.mutation<DivisionDto, { id: string; body: UpdateDivisionBody }>({
            query: ({ id, body }) => ({
                url: `/divisions/${id}`,
                method: "PATCH",
                body,
            }),
            transformResponse: transformResponse<DivisionDto>,
            invalidatesTags: (_result, _err, { id }) => [
                { type: "Divisions", id },
                { type: "Divisions", id: "LIST" },
                "Divisions",
            ],
        }),
    }),
});

export const {
    useGetDivisionsAdminQuery,
    useGetDivisionByIdQuery,
    useCreateDivisionMutation,
    useUpdateDivisionMutation,
} = divisionsApiSlice;
