import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface PilotApplicationAdminItem {
  id: string;
  fullName: string;
  email: string;
  platform: string;
  preferredVersion: string;
  skillLevel: string;
  gamertag: string;
  country: string;
  excitementNote: string | null;
  agreedToTerms: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PilotApplicationsAdminListResponse {
  items: PilotApplicationAdminItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const pilotApplicationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPilotApplicationsAdmin: builder.query<
      PilotApplicationsAdminListResponse,
      { page?: number; limit?: number; search?: string; country?: string; platform?: string; skillLevel?: string }
    >({
      query: ({ page = 1, limit = 25, search, country, platform, skillLevel }) => {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", String(limit));
        if (search?.trim()) params.set("search", search.trim());
        if (country && country !== "all") params.set("country", country);
        if (platform && platform !== "all") params.set("platform", platform);
        if (skillLevel && skillLevel !== "all") params.set("skillLevel", skillLevel);
        return `/pilot-applications/admin?${params.toString()}`;
      },
      transformResponse: transformResponse<PilotApplicationsAdminListResponse>,
      providesTags: ["PilotApplications"],
    }),
  }),
});

export const { useGetPilotApplicationsAdminQuery } = pilotApplicationsApiSlice;
