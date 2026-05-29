"use client";

import { useState, useRef, useEffect } from "react";
import { LifeBuoy, Send, Search, User, MoreHorizontal, CheckCircle2, XCircle, Clock, MessageSquare } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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

    // Mark the user's messages as read once an admin opens the conversation.
    const selectedUnread = conversation?.unreadCount ?? 0;
    useEffect(() => {
        if (selectedId && selectedUnread > 0) {
            markRead(selectedId);
        }
    }, [selectedId, selectedUnread, markRead]);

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
    const filteredItems = items.filter(item => 
        item.userDisplayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.lastMessagePreview?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const selected = items.find((c) => c.id === selectedId);

    return (
        <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_SUPPORT"]}>
            <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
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
                    
                    <div className="flex-1 flex min-h-0">
                        {/* Sidebar List */}
                        <aside className="w-80 lg:w-96 border-r border-border/50 bg-background/50 backdrop-blur-sm flex flex-col flex-shrink-0">
                            <div className="p-4 border-b border-border/50 space-y-4">
                                <h2 className="font-black text-xl flex items-center gap-2 font-heading tracking-tight">
                                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                                        <LifeBuoy className="size-5" />
                                    </div>
                                    Support Inbox
                                </h2>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                    <Input 
                                        placeholder="Search conversations..." 
                                        className="pl-9 bg-muted/30 border-border/50"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                            <ScrollArea className="flex-1">
                                {listLoading ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground">Loading conversations...</div>
                                ) : filteredItems.length === 0 ? (
                                    <div className="p-8 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                        <MessageSquare className="size-8 opacity-20" />
                                        <p>No conversations found.</p>
                                    </div>
                                ) : (
                                    <ul className="p-2 space-y-1">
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

                        {/* Chat Area */}
                        <section className="flex-1 flex flex-col min-w-0 bg-muted/5 relative">
                            {!selectedId ? (
                                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 text-center animate-in fade-in duration-500">
                                    <div className="size-20 rounded-full bg-muted flex items-center justify-center mb-6">
                                        <MessageSquare className="size-10 text-muted-foreground/40" />
                                    </div>
                                    <h3 className="text-xl font-bold text-foreground mb-2">Select a conversation</h3>
                                    <p className="max-w-xs mx-auto">Choose a ticket from the sidebar to view details and reply to the user.</p>
                                </div>
                            ) : (
                                <div className="flex flex-col h-full">
                                    {/* Chat Header */}
                                    <header className="py-4 px-6 border-b border-border/50 bg-background/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
                                        <div className="flex items-center gap-4">
                                            <Avatar className="h-10 w-10 border border-border/50">
                                                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                                                    {selected?.userDisplayName?.[0]?.toUpperCase() ?? "U"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                                                    {selected?.userDisplayName ?? "User"}
                                                    <Badge variant={selected?.status === 'OPEN' ? 'default' : 'secondary'} className={cn(
                                                        "text-[10px] h-5 px-1.5",
                                                        selected?.status === 'OPEN' ? "bg-emerald-500 hover:bg-emerald-600" : "bg-muted text-muted-foreground"
                                                    )}>
                                                        {selected?.status}
                                                    </Badge>
                                                </h3>
                                                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                                    <Clock className="size-3" />
                                                    Updated {selected?.updatedAt ? format(new Date(selected.updatedAt), "MMM d, HH:mm") : "—"}
                                                </p>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" className="text-muted-foreground">
                                            <MoreHorizontal className="size-5" />
                                        </Button>
                                    </header>

                                    {/* Messages Area */}
                                    <ScrollArea className="flex-1 p-6">
                                        {convLoading ? (
                                            <div className="flex justify-center p-8 text-sm text-muted-foreground">Loading messages...</div>
                                        ) : !conversation?.messages?.length ? (
                                            <div className="flex flex-col items-center justify-center h-full text-sm text-muted-foreground">
                                                <p>No messages in this conversation yet.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-6 pb-4 max-w-3xl mx-auto">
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

                                    {/* Input Area */}
                                    <div className="p-4 border-t border-border/50 bg-background/80 backdrop-blur-md">
                                        <div className="max-w-3xl mx-auto flex gap-3 items-end">
                                            <div className="flex-1 relative">
                                                <Input
                                                    placeholder="Type your reply..."
                                                    value={inputValue}
                                                    onChange={(e) => setInputValue(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter" && !e.shiftKey) {
                                                            e.preventDefault();
                                                            handleSend();
                                                        }
                                                    }}
                                                    className="min-h-[50px] py-3 pr-12 bg-muted/30 border-border/50 rounded-xl focus-visible:ring-primary/20"
                                                    disabled={isSending}
                                                />
                                            </div>
                                            <Button
                                                size="icon"
                                                onClick={handleSend}
                                                disabled={!inputValue.trim() || isSending}
                                                className="h-[50px] w-[50px] rounded-xl shadow-lg shadow-primary/20"
                                            >
                                                <Send className="size-5" />
                                            </Button>
                                        </div>
                                        <div className="max-w-3xl mx-auto mt-2 text-center">
                                            <p className="text-[10px] text-muted-foreground">
                                                Press Enter to send.
                                            </p>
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
    return (
        <li>
            <button
                type="button"
                onClick={onSelect}
                className={cn(
                    "w-full text-left rounded-xl p-3 transition-all duration-200 group relative border",
                    isSelected
                        ? "bg-primary/5 border-primary/20 shadow-sm"
                        : "hover:bg-muted/50 border-transparent hover:border-border/50 bg-transparent"
                )}
            >
                {isSelected && (
                    <div className="absolute left-0 top-3 bottom-3 w-1 bg-primary rounded-r-full" />
                )}

                <div className={cn("flex flex-col gap-1", isSelected ? "pl-3" : "pl-1")}>
                    <div className="flex justify-between items-start gap-2">
                        <span className={cn(
                            "font-bold text-sm truncate",
                            isSelected ? "text-primary" : "text-foreground"
                        )}>
                            {item.userDisplayName}
                        </span>
                        <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
                            {item.unreadCount > 0 && (
                                <span className="min-w-5 h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                                    {item.unreadCount > 9 ? "9+" : item.unreadCount}
                                </span>
                            )}
                            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                                {item.lastMessageAt
                                    ? format(new Date(item.lastMessageAt), "MMM d")
                                    : format(new Date(item.updatedAt), "MMM d")}
                            </span>
                        </div>
                    </div>

                    <p className={cn(
                        "text-xs line-clamp-2 leading-relaxed",
                        item.unreadCount > 0 && !isSelected
                            ? "text-foreground font-semibold"
                            : isSelected ? "text-foreground/80" : "text-muted-foreground"
                    )}>
                        {item.lastMessagePreview ?? "No messages"}
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                        {item.status === 'OPEN' ? (
                            <Badge variant="outline" className="text-[10px] px-1.5 h-5 bg-emerald-500/10 text-emerald-600 border-emerald-500/20 gap-1">
                                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Open
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="text-[10px] px-1.5 h-5 bg-muted text-muted-foreground border-border gap-1">
                                <CheckCircle2 className="size-3" />
                                Resolved
                            </Badge>
                        )}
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
                "flex flex-col max-w-[85%] group animate-in fade-in slide-in-from-bottom-2 duration-300",
                fromMe ? "items-end ml-auto" : "items-start"
            )}
        >
            <div className="flex items-center gap-2 mb-1 px-1">
                <span className="text-xs font-bold text-foreground">
                    {message.senderDisplayName || (fromMe ? "You" : "User")}
                </span>
                <span className="text-[10px] text-muted-foreground">
                    {format(new Date(message.createdAt), "HH:mm")}
                </span>
            </div>
            <div
                className={cn(
                    "rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed",
                    fromMe
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-card border border-border/50 text-foreground rounded-tl-sm"
                )}
            >
                {message.body}
            </div>
        </div>
    );
}