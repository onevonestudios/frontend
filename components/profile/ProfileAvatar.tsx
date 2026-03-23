"use client";

import { cn, getInitials } from "@/lib/utils";

export function ProfileAvatar({
    avatarUrl,
    label,
    className,
    fallbackClassName,
    alt,
}: {
    avatarUrl?: string | null;
    label: string;
    className?: string;
    /** Classes for the initials fallback container (e.g. tier colors). */
    fallbackClassName?: string;
    alt?: string;
}) {
    const initials = getInitials(label || "Player");
    if (avatarUrl) {
        return (
            <div className={cn("relative overflow-hidden", className)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={avatarUrl}
                    alt={alt ?? ""}
                    className="size-full object-cover"
                    referrerPolicy="no-referrer"
                />
            </div>
        );
    }
    return (
        <div className={cn("flex items-center justify-center font-black", fallbackClassName, className)}>
            {initials}
        </div>
    );
}
