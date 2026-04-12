import type { AdminActionQueuePayload } from "@/lib/redux/features/adminActionQueue/adminActionQueueApiSlice";

const HREF_TO_QUEUE_KEY: Partial<
  Record<string, keyof Omit<AdminActionQueuePayload, "total">>
> = {
  "/admin/skill-verification": "skillVerificationPending",
  "/admin/match-review": "matchReviewPending",
  "/admin/disputes": "disputesOpen",
  "/admin/leagues": "registrationsPending",
  "/admin/wallet/withdrawals": "withdrawalsPending",
  "/admin/reporting": "refundsDue",
  "/admin/support": "supportAwaitingReply",
};

export function adminNavPendingCount(
  href: string,
  queue: AdminActionQueuePayload | undefined,
): number {
  if (!queue) return 0;
  const key = HREF_TO_QUEUE_KEY[href];
  if (!key) return 0;
  const v = queue[key];
  return typeof v === "number" ? v : 0;
}
