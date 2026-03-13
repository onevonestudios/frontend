"use client";

import { useState, useRef, useEffect } from "react";
import { LifeBuoy, Send } from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    useGetSupportConversationsQuery,
    useGetSupportConversationByIdQuery,
    useReplySupportConversationMutation,
    type SupportConversationListItem,
    type SupportMessage as SupportMessageType,
} from "@/lib/redux/features/support/supportApiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";

export default function AdminSupportPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { data: listData, isLoading: listLoading } = useGetSupportConversationsQuery(
        { limit: 50 },
        { pollingInterval: 15_000 }
    );
    const { data: conversation, isLoading: convLoading } = useGetSupportConversationByIdQuery(
        selectedId!,
        { skip: !selectedId, pollingInterval: selectedId ? 5_000 : 0 }
    );
    const [reply, { isLoading: isSending }] = useReplySupportConversationMutation();

    useEffect(() => {
        if (conversation?.messages?.length) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [conversation?.messages?.length]);

    const handleSend = async () => {
        const body = inputValue.trim();
        if (!selectedId || !body || isSending) return;
        setInputValue("");
        try {
            await reply({ conversationId: selectedId, body }).unwrap();
            toast.success("Reply sent");
        } catch (e: unknown) {
            const msg =
                e &&
                typeof e === "object" &&
                "data" in e &&
                e.data &&
                typeof (e.data as { message?: string }).message === "string"
                    ? (e.data as { message: string }).message
                    : "Failed to send reply";
            toast.error(msg);
            setInputValue(body);
        }
    };

    const items = listData?.items ?? [];
    const selected = items.find((c) => c.id === selectedId);

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_SUPPORT"]}>
            <div className="flex h-screen overflow-hidden bg-muted/30 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/support"
                />
                <main className="flex-1 overflow-hidden flex flex-col relative z-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />
                    <div className="flex-1 flex min-h-0 border-t border-border">
                        <aside className="w-80 lg:w-96 border-r border-border bg-card/50 flex flex-col flex-shrink-0">
                            <div className="p-4 border-b border-border">
                                <h2 className="font-bold text-lg flex items-center gap-2">
                                    <LifeBuoy className="size-5 text-primary" />
                                    Support conversations
                                </h2>
                            </div>
                            <ScrollArea className="flex-1">
                                {listLoading ? (
                                    <p className="p-4 text-sm text-muted-foreground">Loading…</p>
                                ) : items.length === 0 ? (
                                    <p className="p-4 text-sm text-muted-foreground">
                                        No conversations yet.
                                    </p>
                                ) : (
                                    <ul className="p-2 space-y-1">
                                        {items.map((c) => (
                                            <ConversationListItem
                                                key={c.id}
                                                item={c}
                                                isSelected={c.id === selectedId}
                                                onSelect={() => setSelectedId(c.id)}
                                            />
                                        ))}
                                    </ul>
                                )}
                            </ScrollArea>
                        </aside>
                        <section className="flex-1 flex flex-col min-w-0 bg-background/50">
                            {!selectedId ? (
                                <div className="flex-1 flex items-center justify-center text-muted-foreground">
                                    Select a conversation
                                </div>
                            ) : (
                                <Card className="flex-1 flex flex-col min-h-0 m-4 shadow-sm border-border">
                                    <CardHeader className="py-3 px-4 border-b border-border flex-shrink-0">
                                        <CardTitle className="text-base">
                                            {selected?.userDisplayName ?? "User"}
                                        </CardTitle>
                                        <p className="text-xs text-muted-foreground">
                                            {selected?.status} · Updated{" "}
                                            {selected?.updatedAt
                                                ? format(new Date(selected.updatedAt), "MMM d, HH:mm")
                                                : "—"}
                                        </p>
                                    </CardHeader>
                                    <CardContent className="flex-1 flex flex-col min-h-0 p-0">
                                        <ScrollArea className="flex-1 px-4 py-3">
                                            {convLoading ? (
                                                <p className="text-sm text-muted-foreground">
                                                    Loading…
                                                </p>
                                            ) : !conversation?.messages?.length ? (
                                                <p className="text-sm text-muted-foreground">
                                                    No messages in this conversation.
                                                </p>
                                            ) : (
                                                <div className="space-y-3 pb-4">
                                                    {conversation.messages.map((m) => (
                                                        <SupportMessageBubble
                                                            key={m.id}
                                                            message={m}
                                                            fromMe={m.isFromStaff}
                                                        />
                                                    ))}
                                                    <div ref={messagesEndRef} />
                                                </div>
                                            )}
                                        </ScrollArea>
                                        <div className="p-3 border-t border-border flex gap-2 flex-shrink-0">
                                            <Input
                                                placeholder="Type a reply…"
                                                value={inputValue}
                                                onChange={(e) => setInputValue(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (
                                                        e.key === "Enter" &&
                                                        !e.shiftKey
                                                    ) {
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
                                                disabled={
                                                    !inputValue.trim() || isSending
                                                }
                                                aria-label="Send reply"
                                            >
                                                <Send className="size-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </section>
                    </div>
                </main>
            </div>
        </RouteGuard>
    );
}

function ConversationListItem({
    item,
    isSelected,
    onSelect,
}: {
    item: SupportConversationListItem;
    isSelected: boolean;
    onSelect: () => void;
}) {
    return (
        <li>
            <button
                type="button"
                onClick={onSelect}
                className={cn(
                    "w-full text-left rounded-xl p-3 transition-all duration-200 group relative overflow-hidden border",
                    isSelected
                        ? "bg-primary/5 border-primary/20 shadow-sm"
                        : "hover:bg-muted/50 border-transparent hover:border-border/50"
                )}
            >
                {/* Active indicator strip */}
                {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                )}

                <div className={cn("flex flex-col gap-1", isSelected ? "pl-2" : "")}>
                    <div className="flex justify-between items-center gap-2">
                        <span className="font-semibold text-sm truncate text-foreground">
                            {item.userDisplayName}
                        </span>
                        <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
                            {item.lastMessageAt
                                ? format(new Date(item.lastMessageAt), "MMM d, HH:mm")
                                : format(new Date(item.updatedAt), "MMM d")}
                        </span>
                    </div>

                    <p className={cn(
                        "text-xs line-clamp-1 break-all leading-relaxed",
                        isSelected ? "text-foreground/80" : "text-muted-foreground"
                    )}>
                        {item.lastMessagePreview ?? "No messages"}
                    </p>

                    <div className="mt-1 flex items-center">
                        <span className={cn(
                            "text-[10px] px-1.5 py-0.5 rounded-full font-medium border",
                            item.status === 'OPEN'
                                ? "bg-green-500/10 text-green-600 border-green-500/20"
                                : "bg-muted text-muted-foreground border-border"
                        )}>
                            {item.status}
                        </span>
                    </div>
                </div>
            </button>
        </li>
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
                {message.senderDisplayName || (fromMe ? "You" : "User")} ·{" "}
                {format(new Date(message.createdAt), "MMM d, HH:mm")}
            </span>
        </div>
    );
}
