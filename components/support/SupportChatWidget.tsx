"use client";

import { useState, useEffect } from "react";
import { MessageSquare } from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";
import { usePathname } from "next/navigation";
import { SupportChatPanel } from "./SupportChatPanel";

const OPEN_SUPPORT_CHAT_EVENT = "open-support-chat";

export function SupportChatWidget() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname() ?? "";

    useEffect(() => {
        const handler = () => {
            trackEvent("Support Chat Opened", { source: "event", page: pathname });
            setOpen(true);
        };
        window.addEventListener(OPEN_SUPPORT_CHAT_EVENT, handler);
        return () => window.removeEventListener(OPEN_SUPPORT_CHAT_EVENT, handler);
    }, [pathname]);

    const openPanel = () => {
        trackEvent("Support Chat Opened", { source: "fab", page: pathname });
        setOpen(true);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
            {open && (
                <SupportChatPanel
                    showCloseButton
                    onClose={() => setOpen(false)}
                    className="w-[min(24rem,calc(100vw-2rem))] h-[32rem] origin-bottom-right animate-in zoom-in-95 duration-200"
                />
            )}
            {!open && (
                <button
                    type="button"
                    className="group size-16 rounded-2xl bg-primary text-primary-foreground shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center relative overflow-hidden"
                    onClick={openPanel}
                    aria-label="Open support chat"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <MessageSquare className="size-7" />
                    <div className="absolute -top-1 -right-1 size-4 bg-rose-500 rounded-full border-2 border-background flex items-center justify-center animate-pulse" />
                </button>
            )}
        </div>
    );
}

export function openSupportChat() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(OPEN_SUPPORT_CHAT_EVENT));
    }
}
