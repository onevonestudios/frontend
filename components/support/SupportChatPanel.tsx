"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, ShieldAlert } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
    useGetMySupportConversationQuery,
    useSendSupportMessageMutation,
    useMarkMySupportConversationReadMutation,
    type SupportMessage as SupportMessageType,
} from "@/lib/redux/features/support/supportApiSlice";
import { format } from "date-fns";
import { SupportMessageReadReceipt } from "@/components/support/SupportMessageReadReceipt";

export type SupportChatPanelProps = {
    className?: string;
    /** Skip loading conversation (e.g. when floating widget is closed and panel unmounted — unused if panel always mounted). */
    skipConversation?: boolean;
    showCloseButton?: boolean;
    onClose?: () => void;
};

export function SupportChatPanel({
    className,
    skipConversation = false,
    showCloseButton = false,
    onClose,
}: SupportChatPanelProps) {
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { data: conversation, isLoading } = useGetMySupportConversationQuery(undefined, {
        skip: skipConversation,
        pollingInterval: skipConversation ? 0 : 10_000,
    });
    const [sendMessage, { isLoading: isSending }] = useSendSupportMessageMutation();
    const [markRead] = useMarkMySupportConversationReadMutation();

    useEffect(() => {
        if (!skipConversation && conversation?.messages?.length) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [skipConversation, conversation?.messages?.length]);

    // While the panel is visible, mark staff replies as read so the unread badge clears.
    const unreadCount = conversation?.unreadCount ?? 0;
    useEffect(() => {
        if (!skipConversation && unreadCount > 0) {
            markRead();
        }
    }, [skipConversation, unreadCount, markRead, conversation?.messages?.length]);

    const handleSend = async () => {
        const body = inputValue.trim();
        if (!body || isSending) return;
        setInputValue("");
        try {
            await sendMessage({ body }).unwrap();
        } catch {
            setInputValue(body);
        }
    };

    return (
        <div
            className={cn(
                "flex flex-col bg-card/80 backdrop-blur-2xl border border-border/50 shadow-2xl rounded-[2rem] overflow-hidden",
                className,
            )}
        >
            <div className="relative overflow-hidden bg-gradient-to-r from-primary/10 to-transparent p-5 flex-shrink-0 border-b border-border/50">
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 blur-[30px] rounded-full pointer-events-none" />
                <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                            <ShieldAlert className="size-5 text-primary-foreground" />
                        </div>
                        <div>
                            <h3 className="font-black font-heading text-lg tracking-tight leading-none">Support HQ</h3>
                            <p className="text-[10px] font-bold text-primary uppercase tracking-widest mt-1">Online & Ready</p>
                        </div>
                    </div>
                    {showCloseButton && onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="size-8 rounded-full bg-background/50 hover:bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-all border border-border/50"
                            aria-label="Close support chat"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0 p-0 bg-background/30">
                <ScrollArea className="flex-1 min-h-[12rem] px-5 py-4">
                    {isLoading ? (
                        <div className="h-full min-h-[200px] flex items-center justify-center flex-col gap-3">
                            <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Connecting...</p>
                        </div>
                    ) : !conversation?.messages?.length ? (
                        <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center px-4 opacity-70">
                            <MessageSquare className="size-10 text-muted-foreground mb-3" />
                            <p className="text-sm font-bold text-foreground">Need backup?</p>
                            <p className="text-xs text-muted-foreground mt-1 font-medium">
                                Send us a message and our support team will assist you shortly.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4 pb-2">
                            {conversation.messages.map((m) => (
                                <SupportMessageBubble key={m.id} message={m} fromMe={!m.isFromStaff} />
                            ))}
                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </ScrollArea>
                <div className="p-4 bg-card/50 border-t border-border/50 flex gap-3 flex-shrink-0">
                    <input
                        placeholder="Type a message…"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        className="flex-1 h-12 rounded-xl border-2 border-border/50 bg-background px-4 text-sm font-medium focus:border-primary focus:ring-0 transition-all outline-none placeholder:text-muted-foreground"
                        disabled={isSending}
                    />
                    <button
                        type="button"
                        onClick={handleSend}
                        disabled={!inputValue.trim() || isSending}
                        className="size-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50 hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20 shrink-0"
                        aria-label="Send message"
                    >
                        <Send className="size-5 -ml-0.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

function SupportMessageBubble({
    message,
    fromMe,
}: {
    message: SupportMessageType;
    fromMe: boolean;
}) {
    return (
        <div
            className={cn(
                "flex flex-col w-fit max-w-[85%]",
                fromMe ? "ml-auto items-end" : "mr-auto items-start",
            )}
        >
            {!fromMe ? (
                <div
                    className={cn(
                        "text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70 flex items-center gap-1.5",
                        "text-muted-foreground",
                    )}
                >
                    <ShieldAlert className="size-3" />
                    {message.senderDisplayName || "Support"}
                </div>
            ) : null}
            <div
                className={cn(
                    "px-4 py-3 text-sm font-medium leading-relaxed shadow-sm",
                    fromMe
                        ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
                        : "bg-muted border border-border/50 text-foreground rounded-2xl rounded-tl-sm",
                )}
            >
                <p className="whitespace-pre-wrap break-words">{message.body}</p>
                {fromMe ? (
                    <div className="flex justify-end mt-1 -mb-0.5">
                        <SupportMessageReadReceipt
                            createdAt={message.createdAt}
                            isRead={message.isRead}
                            onPrimary
                        />
                    </div>
                ) : null}
            </div>
            {!fromMe ? (
                <span className="text-[10px] text-muted-foreground mt-1 px-1 tabular-nums">
                    {format(new Date(message.createdAt), "HH:mm")}
                </span>
            ) : null}
        </div>
    );
}
