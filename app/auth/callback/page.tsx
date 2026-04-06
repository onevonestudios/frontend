"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/lib/hooks/useAuth";
import { AuthLayout, AuthLogo, AuthCard } from "@/components/auth";
import { showTwitchVodSetupToast } from "@/components/twitch/showTwitchVodSetupToast";

type CallbackState = "loading" | "success" | "error";

function AuthCallbackContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setTokens } = useAuth();
    const [state, setState] = useState<CallbackState>("loading");
    const [errorMessage, setErrorMessage] = useState<string>("");

    useEffect(() => {
        const token = searchParams.get("token");
        const refreshToken = searchParams.get("refreshToken");
        const error = searchParams.get("error");

        if (error) {
            setState("error");
            setErrorMessage(decodeURIComponent(error));
            toast.error("Authentication Failed", {
                description: decodeURIComponent(error),
            });
            return;
        }

        if (token) {
            // Store tokens
            setTokens(token, refreshToken || undefined);
            setState("success");
            
            toast.success("Welcome!", {
                description: "You have successfully signed in.",
            });

            const twitchLogin = searchParams.get("twitchLogin");
            if (twitchLogin) {
                showTwitchVodSetupToast(twitchLogin);
            }

            // Redirect immediately; respect stored redirect from OAuth flow
            const redirectUrl = typeof window !== "undefined"
                ? sessionStorage.getItem("auth_redirect") || "/dashboard"
                : "/dashboard";
            if (typeof window !== "undefined") {
                sessionStorage.removeItem("auth_redirect");
            }
            setTimeout(() => router.push(redirectUrl), 100);
        } else {
            setState("error");
            setErrorMessage("No authentication token received");
            toast.error("Authentication Failed", {
                description: "No authentication token received. Please try again.",
            });
        }
    }, [searchParams, setTokens, router]);

    return (
        <AuthLayout>
            <AuthLogo />
            
            <AuthCard
                title={
                    state === "loading" ? (
                        "Authenticating..."
                    ) : state === "success" ? (
                        <>
                            Welcome to <span className="text-primary">oneVoneStudios</span>
                        </>
                    ) : (
                        "Authentication Failed"
                    )
                }
                description={
                    state === "loading"
                        ? "Please wait while we complete your sign in"
                        : state === "success"
                        ? "Redirecting you to your dashboard..."
                        : errorMessage || "Something went wrong during authentication"
                }
            >
                <div className="flex flex-col items-center justify-center py-8">
                    {state === "loading" && (
                        <Loader2 className="h-16 w-16 animate-spin text-primary" />
                    )}
                    
                    {state === "success" && (
                        <div className="flex flex-col items-center gap-4">
                            <CheckCircle2 className="h-16 w-16 text-green-500" />
                            <p className="text-muted-foreground text-center">
                                You&apos;ll be redirected shortly...
                            </p>
                        </div>
                    )}
                    
                    {state === "error" && (
                        <div className="flex flex-col items-center gap-4">
                            <XCircle className="h-16 w-16 text-destructive" />
                            <button
                                onClick={() => router.push("/signin")}
                                className="text-primary hover:underline font-medium"
                            >
                                Return to Sign In
                            </button>
                        </div>
                    )}
                </div>
            </AuthCard>
        </AuthLayout>
    );
}

export default function AuthCallbackPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <AuthCallbackContent />
        </Suspense>
    );
}
