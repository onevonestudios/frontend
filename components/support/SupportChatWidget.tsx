"use client";

import { useState, useEffect, useRef } from "react";
import { LifeBuoy, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
            {open && (
                <Card className="w-[min(24rem,calc(100vw-2rem))] h-[28rem] flex flex-col shadow-lg border-border">
                    <CardHeader className="py-3 px-4 border-b border-border flex-shrink-0">
                        <CardTitle className="text-base flex items-center gap-2">
                            <LifeBuoy className="size-4 text-primary" />
                            Support
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col min-h-0 p-0">
                        <ScrollArea className="flex-1 px-4 py-3">
                            {isLoading ? (
                                <p className="text-sm text-muted-foreground">Loading…</p>
                            ) : !conversation?.messages?.length ? (
                                <p className="text-sm text-muted-foreground">
                                    No messages yet. Send a message to start the conversation.
                                </p>
                            ) : (
                                <div className="space-y-3 pb-2">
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
                        <div className="p-3 border-t border-border flex gap-2 flex-shrink-0">
                            <Input
                                placeholder="Type a message…"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                className="flex-1"
                                disabled={isSending}
                            />
                            <Button
                                size="icon"
                                onClick={handleSend}
                                disabled={!inputValue.trim() || isSending}
                                aria-label="Send message"
                            >
                                <Send className="size-4" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
            <Button
                size="lg"
                className="rounded-full shadow-lg h-14 w-14 p-0"
                onClick={() => setOpen((o) => !o)}
                aria-label={open ? "Close support chat" : "Open support chat"}
            >
                <LifeBuoy className="size-6" />
            </Button>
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
    // Sender on the right, receiver on the left
    return (
        <div
            className={cn(
                "flex flex-col max-w-[85%]",
                fromMe ? "items-end ml-auto" : "items-start"
            )}
        >
            <div
                className={cn(
                    "rounded-2xl px-3 py-2 text-sm",
                    fromMe
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                )}
            >
                {message.body}
            </div>
            <span className="text-xs text-muted-foreground mt-0.5">
                {message.senderDisplayName || (fromMe ? "You" : "Support")} ·{" "}
                {format(new Date(message.createdAt), "MMM d, HH:mm")}
            </span>
        </div>
    );
}

export function openSupportChat() {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(OPEN_SUPPORT_CHAT_EVENT));
    }
}
