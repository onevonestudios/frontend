import { apiSlice, transformResponse } from "../../api/apiSlice";

export interface AdminActionQueuePayload {
  skillVerificationPending: number | null;
  matchReviewPending: number | null;
  disputesOpen: number | null;
  registrationsPending: number | null;
  withdrawalsPending: number | null;
  refundsDue: number | null;
  supportAwaitingReply: number | null;
  total: number;
}

export const adminActionQueueApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminActionQueue: builder.query<AdminActionQueuePayload, void>({
      query: () => "/admin/action-queue",
      transformResponse: transformResponse<AdminActionQueuePayload>,
      providesTags: ["AdminActionQueue"],
    }),
  }),
});

export const { useGetAdminActionQueueQuery } = adminActionQueueApiSlice;
