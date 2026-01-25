import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Backend API response wrapper
interface BackendApiResponse<T> {
    status: boolean;
    message: string;
    data: T | null;
}

// Transform function to unwrap backend ApiResponse
const transformResponse = <T,>(response: BackendApiResponse<T>): T => {
    if (response.status && response.data !== null) {
        return response.data;
    }
    throw new Error(response.message || 'API request failed');
};

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: `${API_BASE_URL}/api/v1`,
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    endpoints: (builder) => ({
        // Base endpoint that can be extended
    }),
});

// Export transformResponse for use in individual endpoints if needed
export { transformResponse };
