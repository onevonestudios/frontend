"use client";

import { useRouter } from "next/navigation";
import { Loader2, AlertTriangle, LogOut, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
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

    if (isUserLoading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4 font-display">
            <div className="bg-card border border-border/50 rounded-2xl p-8 max-w-md w-full shadow-lg">
                <div className="text-center mb-6">
                    <div className="mx-auto size-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-4 text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="size-6" />
                    </div>
                    <h1 className="text-xl font-black tracking-tight font-heading">Account deletion requested</h1>
                    <p className="text-muted-foreground mt-2">
                        You requested that your account be deleted. If you do nothing, it will be permanently deleted{deleteAt ? ` on ${deleteAt}` : " after 7 days"}.
                    </p>
                    <p className="text-muted-foreground mt-8 text-sm">
                        Changed your mind? Cancel the deletion to keep your account.
                    </p>
                </div>

                <div className="flex flex-col gap-3">
                    <Button
                        type="button"
                        onClick={handleCancelDeletion}
                        disabled={isCancelling}
                        className="w-full rounded-xl font-bold"
                    >
                        {isCancelling ? <Loader2 className="size-4 animate-spin mr-2" /> : <XCircle className="size-4 mr-2" />}
                        Cancel deletion
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleLogOut}
                        className="w-full rounded-xl font-bold"
                    >
                        <LogOut className="size-4 mr-2" />
                        Log out
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function AccountPendingDeletionPage() {
    return (
        <RouteGuard requireAuth>
            <AccountPendingDeletionContent />
        </RouteGuard>
    );
}
