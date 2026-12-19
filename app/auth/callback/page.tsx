"use client";

import { AccessTicket, TicketLink, TicketLoading } from "@/app/auth/AccessTicket";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { useAuth } from "@/lib/hooks/useAuth";
import { showTwitchVodSetupToast } from "@/components/twitch/showTwitchVodSetupToast";

type CallbackState = "loading" | "success" | "error";

function AuthCallbackContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setTokens } = useAuth();
    const [state, setState] = useState<CallbackState>("loading");
    const [errorMessage, setErrorMessage] = useState<string>("");

    useEffect(() => {
        const error = searchParams.get("error");

        if (error) {
            setState("error");
            setErrorMessage(decodeURIComponent(error));
            toast.error("Authentication Failed", {
                description: decodeURIComponent(error),
            });
            return;
        }

        const code = searchParams.get("code");
        if (!code) {
            setState("error");
            setErrorMessage("No authentication code received");
            toast.error("Authentication Failed", {
                description: "No authentication code received. Please try again.",
            });
            return;
        }

        let cancelled = false;

        (async () => {
            try {
                const res = await fetch("/api/v1/auth/oauth/exchange", {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ code }),
                });
                const json = (await res.json()) as {
                    status?: boolean;
                    message?: string;
                    data?: {
                        accessToken: string;
                        twitchLogin?: string;
                    };
                };
                if (!res.ok || !json.status || !json.data) {
                    throw new Error(json.message || "Token exchange failed");
                }
                if (cancelled) return;

                const { accessToken, twitchLogin } = json.data;
                setTokens(accessToken);
                setState("success");

                toast.success("Welcome!", {
                    description: "You have successfully signed in.",
                });

                if (twitchLogin) {
                    showTwitchVodSetupToast(twitchLogin);
                }

                const redirectUrl =
                    typeof window !== "undefined"
                        ? sessionStorage.getItem("auth_redirect") || "/dashboard"
                        : "/dashboard";
                if (typeof window !== "undefined") {
                    sessionStorage.removeItem("auth_redirect");
                }
                setTimeout(() => router.replace(redirectUrl), 100);
            } catch (e) {
                if (cancelled) return;
                const msg =
                    e instanceof Error ? e.message : "Authentication failed";
                setState("error");
                setErrorMessage(msg);
                toast.error("Authentication Failed", { description: msg });
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [searchParams, setTokens, router]);

    return (
        <AccessTicket label="Player sign in" alert={state === "error"}
            title={state === "loading" ? "Signing in" : state === "success" ? "Welcome back" : "Sign in failed"}>
            {state === "error" ? (
                <>
                    <p>{errorMessage || "Something went wrong during authentication."}</p>
                    <TicketLink />
                </>
            ) : (
                <p role="status">
                    {state === "loading" ? "Please wait while we finish signing you in." : "You’re signed in. Redirecting…"}
                </p>
            )}
        </AccessTicket>
    );
}

export default function AuthCallbackPage() {
    return (
        <Suspense fallback={<TicketLoading />}>
            <AuthCallbackContent />
        </Suspense>
    );
}
