"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
    useGetMySupportConversationQuery,
    useSendSupportMessageMutation,
    type SupportMessage as SupportMessageType,
} from "@/lib/redux/features/support/supportApiSlice";
import { format } from "date-fns";

const OPEN_SUPPORT_CHAT_EVENT = "open-support-chat";

export function SupportChatWidget() {
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { data: conversation, isLoading } = useGetMySupportConversationQuery(undefined, {
        skip: !open,
        pollingInterval: open ? 10_000 : 0,
    });
    const [sendMessage, { isLoading: isSending }] = useSendSupportMessageMutation();

    useEffect(() => {
        const handler = () => setOpen(true);
        window.addEventListener(OPEN_SUPPORT_CHAT_EVENT, handler);
        return () => window.removeEventListener(OPEN_SUPPORT_CHAT_EVENT, handler);
    }, []);

    useEffect(() => {
        if (open && conversation?.messages?.length) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [open, conversation?.messages?.length]);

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
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
            {open && (
                <div className="w-[min(24rem,calc(100vw-2rem))] h-[32rem] flex flex-col bg-card/80 backdrop-blur-2xl border border-border/50 shadow-2xl rounded-[2rem] overflow-hidden origin-bottom-right animate-in zoom-in-95 duration-200">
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
                            <button 
                                onClick={() => setOpen(false)}
                                className="size-8 rounded-full bg-background/50 hover:bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-all border border-border/50"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                    </div>
                    
                    <div className="flex-1 flex flex-col min-h-0 p-0 bg-background/30">
                        <ScrollArea className="flex-1 px-5 py-4">
                            {isLoading ? (
                                <div className="h-full flex items-center justify-center flex-col gap-3">
                                    <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Connecting...</p>
                                </div>
                            ) : !conversation?.messages?.length ? (
                                <div className="h-full flex flex-col items-center justify-center text-center px-4 opacity-70">
                                    <MessageSquare className="size-10 text-muted-foreground mb-3" />
                                    <p className="text-sm font-bold text-foreground">Need backup?</p>
                                    <p className="text-xs text-muted-foreground mt-1 font-medium">Send us a message and our support team will assist you shortly.</p>
                                </div>
                            ) : (
                                <div className="space-y-4 pb-2">
                                    {conversation.messages.map((m) => (
                                        <SupportMessageBubble
                                            key={m.id}
                                            message={m}
                                            fromMe={!m.isFromStaff}
                                        />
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
            )}
            {!open && (
                <button
                    className="group size-16 rounded-2xl bg-primary text-primary-foreground shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center relative overflow-hidden"
                    onClick={() => setOpen(true)}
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
                fromMe ? "ml-auto items-end" : "mr-auto items-start"
            )}
        >
            <div className={cn(
                "text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70 flex items-center gap-1.5",
                fromMe ? "text-primary" : "text-muted-foreground"
            )}>
                {!fromMe && <ShieldAlert className="size-3" />}
                {message.senderDisplayName || (fromMe ? "You" : "Support")}
            </div>
            <div
                className={cn(
                    "px-4 py-3 text-sm font-medium leading-relaxed shadow-sm",
                    fromMe
                        ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
                        : "bg-muted border border-border/50 text-foreground rounded-2xl rounded-tl-sm"
                )}
            >
                {message.body}
            </div>
            <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1.5 opacity-50">
                {format(new Date(message.createdAt), "HH:mm")}
            </span>
        </div>
    );
}

export function openSupportChat() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(OPEN_SUPPORT_CHAT_EVENT));
    }
}
