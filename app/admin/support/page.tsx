"use client";

import { useState, useRef, useEffect } from "react";
import {
    LifeBuoy,
    Send,
    Search,
    ArrowLeft,
    CheckCircle2,
    Clock,
    MessageSquare,
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
    useGetSupportConversationsQuery,
    useGetSupportConversationByIdQuery,
    useReplySupportConversationMutation,
    useMarkSupportConversationReadMutation,
    type SupportConversationListItem,
    type SupportMessage as SupportMessageType,
} from "@/lib/redux/features/support/supportApiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SupportMessageReadReceipt } from "@/components/support/SupportMessageReadReceipt";

export default function AdminSupportPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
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
    const [markRead] = useMarkSupportConversationReadMutation();

    useEffect(() => {
        if (conversation?.messages?.length) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [conversation?.messages?.length]);

    const selectedUnread = conversation?.unreadCount ?? 0;
    useEffect(() => {
        if (selectedId && selectedUnread > 0) {
            markRead(selectedId);
        }
    }, [selectedId, selectedUnread, markRead, conversation?.messages?.length]);

    const handleSend = async () => {
        const body = inputValue.trim();
        if (!selectedId || !body || isSending) return;
        setInputValue("");
        try {
            await reply({ conversationId: selectedId, body }).unwrap();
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
    const filteredItems = items.filter(
        (item) =>
            item.userDisplayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.lastMessagePreview?.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    const selected = items.find((c) => c.id === selectedId);

    const showMobileThread = Boolean(selectedId);

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_SUPPORT"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/admin/support"
                />
                <main className="flex-1 overflow-hidden flex flex-col relative z-0 min-w-0">
                    <DashboardHeader
                        user={user}
                        isUserLoading={isUserLoading}
                        isNewUser={isNewUser}
                    />

                    <div className="flex-1 flex min-h-0">
                        {/* Conversation list — full width on mobile; sidebar on lg+ */}
                        <aside
                            className={cn(
                                "border-r border-border/50 bg-background/50 backdrop-blur-sm flex flex-col flex-shrink-0 min-h-0",
                                "w-full lg:w-80 xl:w-96",
                                showMobileThread && "hidden lg:flex",
                            )}
                        >
                            <div className="p-4 border-b border-border/50 space-y-4">
                                <h2 className="font-black text-xl flex items-center gap-2 font-heading tracking-tight">
                                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                        <LifeBuoy className="size-5" />
                                    </div>
                                    Chats
                                </h2>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Search chats…"
                                        className="pl-9 bg-muted/30 border-border/50"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                            <ScrollArea className="flex-1 min-h-0">
                                {listLoading ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground">
                                        Loading chats…
                                    </div>
                                ) : filteredItems.length === 0 ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                        <MessageSquare className="size-8 opacity-20" />
                                        <p>No chats found.</p>
                                    </div>
                                ) : (
                                    <ul className="p-2 space-y-0.5">
                                        {filteredItems.map((c) => (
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

                        {/* Thread — hidden on mobile until a chat is selected */}
                        <section
                            className={cn(
                                "flex-1 flex flex-col min-w-0 min-h-0 bg-muted/5 relative",
                                !showMobileThread && "hidden lg:flex",
                            )}
                        >
                            {!selectedId ? (
                                <div className="flex-1 hidden lg:flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
                                    <div className="size-20 rounded-full bg-muted flex items-center justify-center mb-6">
                                        <MessageSquare className="size-10 text-muted-foreground/40" />
                                    </div>
                                    <h3 className="text-xl font-bold text-foreground mb-2">
                                        Select a chat
                                    </h3>
                                    <p className="max-w-xs mx-auto">
                                        Choose a conversation from the list to read and reply.
                                    </p>
                                </div>
                            ) : (
                                <div className="flex flex-col h-full min-h-0">
                                    <header className="py-3 px-3 sm:px-4 border-b border-border/50 bg-background/80 backdrop-blur-md flex items-center gap-3 sticky top-0 z-10 shrink-0">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="lg:hidden shrink-0 -ml-1"
                                            onClick={() => setSelectedId(null)}
                                            aria-label="Back to chat list"
                                        >
                                            <ArrowLeft className="size-5" />
                                        </Button>
                                        <Avatar className="h-10 w-10 border border-border/50 shrink-0">
                                            <AvatarFallback className="bg-primary/10 text-primary font-bold">
                                                {selected?.userDisplayName?.[0]?.toUpperCase() ?? "U"}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-sm text-foreground truncate flex items-center gap-2">
                                                {selected?.userDisplayName ?? "User"}
                                                <Badge
                                                    variant={
                                                        selected?.status === "OPEN"
                                                            ? "default"
                                                            : "secondary"
                                                    }
                                                    className={cn(
                                                        "text-[10px] h-5 px-1.5 shrink-0",
                                                        selected?.status === "OPEN"
                                                            ? "bg-emerald-500 hover:bg-emerald-600"
                                                            : "bg-muted text-muted-foreground",
                                                    )}
                                                >
                                                    {selected?.status}
                                                </Badge>
                                            </h3>
                                            <p className="text-xs text-muted-foreground flex items-center gap-1.5 truncate">
                                                <Clock className="size-3 shrink-0" />
                                                Updated{" "}
                                                {selected?.updatedAt
                                                    ? format(
                                                          new Date(selected.updatedAt),
                                                          "MMM d, HH:mm",
                                                      )
                                                    : "—"}
                                            </p>
                                        </div>
                                    </header>

                                    <ScrollArea className="flex-1 min-h-0">
                                        <div className="p-4 sm:p-6">
                                            {convLoading ? (
                                                <div className="flex justify-center p-8 text-sm text-muted-foreground">
                                                    Loading messages…
                                                </div>
                                            ) : !conversation?.messages?.length ? (
                                                <div className="flex flex-col items-center justify-center min-h-[12rem] text-sm text-muted-foreground">
                                                    <p>No messages in this chat yet.</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-4 pb-4 max-w-3xl mx-auto">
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
                                        </div>
                                    </ScrollArea>

                                    <div className="p-3 sm:p-4 border-t border-border/50 bg-background/80 backdrop-blur-md shrink-0">
                                        <div className="max-w-3xl mx-auto flex gap-2 sm:gap-3 items-end">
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
                                                className="min-h-[48px] py-3 bg-muted/30 border-border/50 rounded-2xl focus-visible:ring-primary/20"
                                                disabled={isSending}
                                            />
                                            <Button
                                                size="icon"
                                                onClick={handleSend}
                                                disabled={!inputValue.trim() || isSending}
                                                className="h-12 w-12 rounded-2xl shadow-lg shadow-primary/20 shrink-0"
                                                aria-label="Send message"
                                            >
                                                <Send className="size-5" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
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
    const timeLabel = item.lastMessageAt
        ? format(new Date(item.lastMessageAt), "HH:mm")
        : item.updatedAt
          ? format(new Date(item.updatedAt), "MMM d")
          : "";

    return (
        <li>
            <button
                type="button"
                onClick={onSelect}
                className={cn(
                    "w-full text-left rounded-xl p-3 transition-colors flex items-center gap-3",
                    isSelected
                        ? "bg-primary/10 lg:bg-primary/5"
                        : "hover:bg-muted/60 active:bg-muted/80",
                )}
            >
                <Avatar className="h-12 w-12 shrink-0 border border-border/40">
                    <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                        {item.userDisplayName?.[0]?.toUpperCase() ?? "U"}
                    </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                    <div className="flex justify-between items-baseline gap-2">
                        <span
                            className={cn(
                                "font-semibold text-sm truncate",
                                item.unreadCount > 0 ? "text-foreground" : "text-foreground/90",
                            )}
                        >
                            {item.userDisplayName}
                        </span>
                        {timeLabel ? (
                            <span className="text-[11px] text-muted-foreground shrink-0 tabular-nums">
                                {timeLabel}
                            </span>
                        ) : null}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p
                            className={cn(
                                "text-xs truncate",
                                item.unreadCount > 0
                                    ? "text-foreground font-medium"
                                    : "text-muted-foreground",
                            )}
                        >
                            {item.lastMessagePreview ?? "No messages yet"}
                        </p>
                        {item.unreadCount > 0 ? (
                            <span className="min-w-5 h-5 px-1.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                {item.unreadCount > 9 ? "9+" : item.unreadCount}
                            </span>
                        ) : item.status === "CLOSED" ? (
                            <CheckCircle2 className="size-3.5 text-muted-foreground shrink-0" aria-hidden />
                        ) : null}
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
    return (
        <div
            className={cn(
                "flex flex-col max-w-[85%] animate-in fade-in slide-in-from-bottom-1 duration-200",
                fromMe ? "items-end ml-auto" : "items-start",
            )}
        >
            <div
                className={cn(
                    "rounded-2xl px-3.5 py-2.5 text-sm shadow-sm leading-relaxed",
                    fromMe
                        ? "bg-primary text-primary-foreground rounded-tr-md"
                        : "bg-card border border-border/50 text-foreground rounded-tl-md",
                )}
            >
                <p className="whitespace-pre-wrap break-words">{message.body}</p>
                <div
                    className={cn(
                        "flex items-center justify-end gap-1.5 mt-1",
                        fromMe ? "-mb-0.5" : "hidden",
                    )}
                >
                    {fromMe ? (
                        <SupportMessageReadReceipt
                            createdAt={message.createdAt}
                            isRead={message.isRead}
                            onPrimary
                        />
                    ) : null}
                </div>
            </div>
            {!fromMe ? (
                <span className="text-[10px] text-muted-foreground mt-1 px-1 tabular-nums">
                    {format(new Date(message.createdAt), "HH:mm")}
                </span>
            ) : null}
        </div>
    );
}