"use client";

import { AccessTicket, TicketAction, TicketLoading } from "@/app/auth/AccessTicket";
import { useRouter } from "next/navigation";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery, useCancelDeletionMutation } from "@/lib/redux/features/users/usersApiSlice";
import { clearTokensAndRedirect } from "@/lib/redux/api/apiSlice";
import { apiSlice } from "@/lib/redux/api/apiSlice";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";

function AccountPendingDeletionContent() {
    const router = useRouter();
    const dispatch = useDispatch();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const [cancelDeletion, { isLoading: isCancelling }] = useCancelDeletionMutation();

    const deleteAt = user?.deleteAt ? (() => {
        try {
            return format(parseISO(user.deleteAt), "PPP");
        } catch {
            return user.deleteAt;
        }
    })() : null;

    const handleCancelDeletion = async () => {
        try {
            await cancelDeletion().unwrap();
            dispatch(apiSlice.util.invalidateTags(["User"]));
            toast.success("Account deletion cancelled", {
                description: "Your account is no longer scheduled for deletion.",
            });
            router.push("/dashboard");
        } catch {
            toast.error("Failed to cancel deletion");
        }
    };

    const handleLogOut = () => {
        clearTokensAndRedirect();
    };

    if (isUserLoading || !user) return <TicketLoading />;

    return (
        <AccessTicket label="Account status" title="Deletion requested">
            <p>Your account will be permanently deleted <strong>{deleteAt ? `on ${deleteAt}` : "after 7 days"}</strong>.</p>
            <p>Changed your mind? Cancel the deletion to keep your account.</p>
            <TicketAction busy={isCancelling} onClick={handleCancelDeletion}>
                {isCancelling ? "Cancelling…" : "Cancel deletion"}
            </TicketAction>
            <button type="button" onClick={handleLogOut}>Log out</button>
        </AccessTicket>
    );
}

export default function AccountPendingDeletionPage() {
    return (
        <RouteGuard requireAuth>
            <AccountPendingDeletionContent />
        </RouteGuard>
    );
}
