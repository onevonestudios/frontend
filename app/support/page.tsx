"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LifeBuoy, Send } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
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

export default function SupportPage() {
    const router = useRouter();
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { data: conversation, isLoading: convLoading } = useGetMySupportConversationQuery(undefined, {
        pollingInterval: 10_000,
    });
    const [sendMessage, { isLoading: isSending }] = useSendSupportMessageMutation();

    useEffect(() => {
        if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") {
            router.replace("/admin/support");
        }
    }, [user?.role, router]);

    useEffect(() => {
        if (conversation?.messages?.length) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [conversation?.messages?.length]);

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
        <RouteGuard requireAuth>
            <div className="flex h-screen overflow-hidden bg-muted/10 text-foreground selection:bg-primary/20">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/support"
                />

                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="p-6 md:p-8 flex-1 flex flex-col max-w-2xl mx-auto w-full">
                        <Card className="flex-1 flex flex-col min-h-0 shadow-lg border-border">
                            <CardHeader className="py-4 px-6 border-b border-border flex-shrink-0">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <LifeBuoy className="size-5 text-primary" />
                                    Support
                                </CardTitle>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Chat with our team. We typically respond within 24 hours.
                                </p>
                            </CardHeader>
                            <CardContent className="flex-1 flex flex-col min-h-0 p-0">
                                <ScrollArea className="flex-1 px-6 py-4">
                                    {convLoading ? (
                                        <p className="text-sm text-muted-foreground">Loading…</p>
                                    ) : !conversation?.messages?.length ? (
                                        <p className="text-sm text-muted-foreground">
                                            No messages yet. Send a message to start the conversation.
                                        </p>
                                    ) : (
                                        <div className="space-y-4 pb-4">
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
                                <div className="p-4 border-t border-border flex gap-2 flex-shrink-0">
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
                                        onClick={handleSend}
                                        disabled={!inputValue.trim() || isSending}
                                    >
                                        <Send className="size-4 mr-2" />
                                        Send
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </main>
            </div>
        </RouteGuard>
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
                    "rounded-2xl px-4 py-2.5 text-sm",
                    fromMe
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                )}
            >
                {message.body}
            </div>
            <span className="text-xs text-muted-foreground mt-1">
                {message.senderDisplayName || (fromMe ? "You" : "Support")} ·{" "}
                {format(new Date(message.createdAt), "MMM d, HH:mm")}
            </span>
        </div>
    );
}
