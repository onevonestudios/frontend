"use client";

import { AccessTicket, SetupFields, TicketAction, TicketLoading } from "@/app/auth/AccessTicket";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useSetPasswordMutation } from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)/;

function SetPasswordContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const redirect = searchParams.get("redirect") || "/dashboard";

    const [setPassword, { isLoading }] = useSetPasswordMutation();
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (formData.password.length < PASSWORD_MIN_LENGTH) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (!PASSWORD_REGEX.test(formData.password)) {
            setError("Password must contain at least one letter and one number.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            await setPassword({ password: formData.password }).unwrap();
            toast.success("Password set", {
                description: "You can now sign in with email and password. Redirecting...",
            });
            setTimeout(() => router.push(redirect), 800);
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && typeof (err as { data?: { message?: string } }).data?.message === "string"
                ? (err as { data: { message: string } }).data.message
                : "Failed to set password.";
            setError(message);
        }
    };

    const handleSkip = () => {
        if (typeof window !== "undefined") {
            sessionStorage.setItem("password-setup-skipped", "1");
        }
        router.push(redirect);
    };

    return (
        <AccessTicket label="Account security" title="Set a password">
            <p>Sign in with email even if you unlink your social account. You can also set a password later in your profile.</p>
            <form onSubmit={handleSubmit}>
                <SetupFields values={formData} onChange={setFormData} disabled={isLoading} error={error} />
                <TicketAction busy={isLoading}>{isLoading ? "Setting password…" : "Set password"}</TicketAction>
                <button type="button" onClick={handleSkip} disabled={isLoading}>I’ll do this later</button>
            </form>
        </AccessTicket>
    );
}

export default function SetPasswordPage() {
    return (
        <RouteGuard requireAuth>
            <Suspense fallback={<TicketLoading />}>
                <SetPasswordContent />
            </Suspense>
        </RouteGuard>
    );
}
