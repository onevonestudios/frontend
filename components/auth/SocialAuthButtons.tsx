"use client";

import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

// Social provider configuration
const SOCIAL_PROVIDERS = [
    {
        id: "discord",
        name: "Discord",
        iconColor: "text-[#5865F2]",
        icon: (
            <svg className="w-5 h-5" viewBox="0 0 127.14 96.36" fill="currentColor">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.71,32.65-1.82,56.63.45,80.21a105.73,105.73,0,0,0,32.22,16.15,77.7,77.7,0,0,0,7.07-11.39,67.42,67.42,0,0,1-11.23-5.38c.95-.69,1.89-1.42,2.8-2.18a74.37,74.37,0,0,0,64.62,0c.91.76,1.85,1.49,2.81,2.18a67.76,67.76,0,0,1-11.23,5.38,77.48,77.48,0,0,0,7.07,11.39,105.09,105.09,0,0,0,32.25-16.15c2.61-27.24-4.52-50.87-19.1-72.14ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
            </svg>
        ),
        authPath: "/auth/discord",
    },
    // {
    //     id: "playstation",
    //     name: "PlayStation",
    //     bgColor: "bg-[#003791]",
    //     hoverColor: "hover:bg-[#002d7a]",
    //     icon: (
    //         <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    //             <path d="M9.5 7.5v9l7-4.5-7-4.5z" />
    //         </svg>
    //     ),
    //     authPath: "/auth/psn",
    // },
    {
        id: "twitch",
        name: "Twitch",
        iconColor: "text-[#9147FF]",
        icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
            </svg>
        ),
        authPath: "/auth/twitch",
    },
    {
        id: "youtube",
        name: "YouTube",
        iconColor: "text-[#FF0000]",
        icon: (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
        ),
        authPath: "/auth/youtube",
    },
    // {
    //     id: "ea",
    //     name: "EA",
    //     bgColor: "bg-[#FF4747]",
    //     hoverColor: "hover:bg-[#e63e3e]",
    //     icon: (
    //         <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    //             <circle cx="12" cy="12" r="10" />
    //         </svg>
    //     ),
    //     authPath: "/auth/ea",
    // },
] as const;

interface SocialAuthButtonsProps {
    disabled?: boolean;
    prefix?: "Sign in" | "Sign up" | "Continue";
}

/**
 * Social authentication buttons for OAuth providers
 */
const AUTH_REDIRECT_KEY = "auth_redirect";

export function SocialAuthButtons({
    disabled = false,
    prefix = "Continue"
}: SocialAuthButtonsProps) {
    const searchParams = useSearchParams();

    const handleSocialAuth = (authPath: string) => {
        // Preserve intended redirect (e.g. /dashboard) for auth callback
        const intendedRedirect = searchParams.get("redirect");
        if (intendedRedirect) {
            sessionStorage.setItem(AUTH_REDIRECT_KEY, intendedRedirect);
        }

        const callbackUrl = `${window.location.origin}/auth/callback`;
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
        const oauthUrl = `${apiUrl}/api/v1${authPath}?redirect=${encodeURIComponent(callbackUrl)}`;
        window.location.assign(oauthUrl);
    };

    return (
        <div className="grid grid-cols-3 gap-2">
            {SOCIAL_PROVIDERS.map((provider) => (
                <Button
                    key={provider.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleSocialAuth(provider.authPath)}
                    variant="outline"
                    aria-label={`${prefix} with ${provider.name}`}
                    className="h-12 gap-1.5 rounded-xl border-slate-200 bg-white px-1 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 sm:text-sm"
                >
                    <span className={provider.iconColor}>{provider.icon}</span>
                    <span className="max-[360px]:sr-only">{provider.name}</span>
                </Button>
            ))}
        </div>
    );
}
