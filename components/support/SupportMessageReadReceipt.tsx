"use client";

import { Check, CheckCheck } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type SupportMessageReadReceiptProps = {
    createdAt: string;
    isRead: boolean;
    /** Outgoing bubble on primary (teal) background */
    onPrimary?: boolean;
    className?: string;
};

export function SupportMessageReadReceipt({
    createdAt,
    isRead,
    onPrimary = false,
    className,
}: SupportMessageReadReceiptProps) {
    const statusLabel = isRead ? "Read" : "Sent";

    if (onPrimary) {
        return (
            <span
                className={cn(
                    "inline-flex items-center gap-1.5 rounded-md bg-black/20 px-1.5 py-0.5",
                    "text-[10px] font-medium tabular-nums text-primary-foreground",
                    className,
                )}
                title={statusLabel}
            >
                <span className="opacity-90">{format(new Date(createdAt), "HH:mm")}</span>
                <span className="h-3 w-px bg-primary-foreground/30" aria-hidden />
                <span className="inline-flex items-center gap-0.5 uppercase tracking-wide text-[9px]">
                    {isRead ? (
                        <>
                            <CheckCheck
                                className="size-3.5 stroke-[2.5]"
                                aria-hidden
                            />
                            <span>Read</span>
                        </>
                    ) : (
                        <>
                            <Check className="size-3 stroke-[2.5] opacity-80" aria-hidden />
                            <span className="opacity-80">Sent</span>
                        </>
                    )}
                </span>
            </span>
        );
    }

    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 text-[10px] tabular-nums text-muted-foreground",
                className,
            )}
            title={statusLabel}
        >
            <span>{format(new Date(createdAt), "HH:mm")}</span>
            {isRead ? (
                <CheckCheck
                    className="size-3.5 text-primary stroke-[2.5]"
                    aria-label={statusLabel}
                />
            ) : (
                <Check className="size-3 opacity-60" aria-label={statusLabel} />
            )}
        </span>
    );
}
