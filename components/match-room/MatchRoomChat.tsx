"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, Send, ShieldCheck, X, Loader2 } from "lucide-react";
import { useSocket } from "@/lib/socket/SocketProvider";
import {
  useGetMatchRoomChatQuery,
  useSendMatchRoomChatMutation,
  type MatchRoomChatMessageDto,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface MatchRoomChatProps {
  roomCode: string;
  currentUserId: string;
}

const MAX_LENGTH = 2000;

function mergeMessages(
  existing: MatchRoomChatMessageDto[],
  incoming: MatchRoomChatMessageDto[],
): MatchRoomChatMessageDto[] {
  const byId = new Map<string, MatchRoomChatMessageDto>();
  for (const m of existing) byId.set(m.id, m);
  for (const m of incoming) byId.set(m.id, m);
  return Array.from(byId.values()).sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function MatchRoomChat({ roomCode, currentUserId }: MatchRoomChatProps) {
  const { socket, connected } = useSocket();
  const [isOpen, setIsOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<MatchRoomChatMessageDto[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useGetMatchRoomChatQuery(
    { roomCode, limit: 50 },
    { skip: !roomCode },
  );
  const [sendMessage, { isLoading: isSending }] = useSendMatchRoomChatMutation();

  // Seed local state from the REST history once it loads.
  useEffect(() => {
    if (data?.messages) {
      setMessages((prev) => mergeMessages(prev, data.messages));
    }
  }, [data]);

  // Ensure this socket is a member of the room so it receives `room:chat` events.
  // We intentionally do not emit `room:leave` here: the surrounding match-room view
  // also depends on room membership, and leaving is handled on socket disconnect.
  useEffect(() => {
    if (!socket || !roomCode || !connected) return;
    socket.emit("room:join", { roomCode: roomCode.trim().toUpperCase() });
  }, [socket, roomCode, connected]);

  useEffect(() => {
    if (!socket) return;
    const handleChat = (msg: MatchRoomChatMessageDto) => {
      setMessages((prev) => mergeMessages(prev, [msg]));
      if (msg.senderId !== currentUserId) {
        setUnread((n) => (isOpen ? 0 : n + 1));
      }
    };
    socket.on("room:chat", handleChat);
    return () => {
      socket.off("room:chat", handleChat);
    };
  }, [socket, currentUserId, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setUnread(0);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages.length]);

  const orderedMessages = useMemo(() => messages, [messages]);

  const submit = useCallback(async () => {
    const text = draft.trim();
    if (!text || isSending) return;
    try {
      const created = await sendMessage({ roomCode, text }).unwrap();
      setMessages((prev) => mergeMessages(prev, [created]));
      setDraft("");
    } catch (err) {
      const e = err as { data?: { message?: string } };
      toast.error(e?.data?.message || "Could not send message");
    }
  }, [draft, isSending, sendMessage, roomCode]);

  return (
    <div className="fixed right-5 top-24 z-50 flex flex-col items-end gap-4 print:hidden">
      {isOpen && (
        <div className="flex h-[32rem] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-[24px] border border-border/50 bg-card/95 backdrop-blur-2xl shadow-2xl shadow-black/10 animate-in slide-in-from-bottom-4 fade-in duration-200">
          <div className="flex shrink-0 items-center justify-between border-b border-border/50 bg-gradient-to-r from-primary/10 via-transparent to-transparent px-5 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                <MessageCircle className="size-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-base font-black tracking-tight text-foreground leading-none mb-1">
                  Match Chat
                </h3>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "inline-block size-1.5 rounded-full",
                      connected ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" : "bg-muted-foreground/40",
                    )}
                  />
                  <p className="truncate text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                    {connected ? "Live" : "Connecting..."}
                  </p>
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
            {isLoading ? (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <Loader2 className="size-6 animate-spin text-primary/50" />
              </div>
            ) : orderedMessages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center space-y-3">
                <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                  <MessageCircle className="size-6 text-muted-foreground/50" />
                </div>
                <p className="text-sm font-medium text-muted-foreground max-w-[12rem]">
                  No messages yet. Say hello to your opponent.
                </p>
              </div>
            ) : (
              orderedMessages.map((m, i) => {
                const mine = m.senderId === currentUserId;
                const showHeader = i === 0 || orderedMessages[i - 1].senderId !== m.senderId;

                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex w-full",
                      mine ? "justify-end" : "justify-start",
                      !showHeader && "mt-1"
                    )}
                  >
                    <div
                      className={cn(
                        "flex max-w-[85%] flex-col gap-1",
                        mine ? "items-end" : "items-start",
                      )}
                    >
                      {showHeader && (
                        <span
                          className={cn(
                            "flex items-center gap-1 px-1 text-[10px] font-bold uppercase tracking-wider",
                            m.isAdmin
                              ? "text-amber-600 dark:text-amber-400"
                              : mine
                                ? "text-primary"
                                : "text-muted-foreground",
                          )}
                        >
                          {m.isAdmin ? (
                            <ShieldCheck className="size-3" />
                          ) : null}
                          {mine ? "You" : m.senderName}
                          {m.isAdmin ? " · Admin" : ""}
                        </span>
                      )}
                      <div
                        className={cn(
                          "px-4 py-2.5 shadow-sm text-sm leading-relaxed whitespace-pre-wrap break-words",
                          m.isAdmin
                            ? "rounded-2xl rounded-bl-sm border border-amber-300/60 bg-amber-50 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100"
                            : mine
                              ? "rounded-2xl rounded-br-sm bg-primary text-primary-foreground"
                              : "rounded-2xl rounded-bl-sm border border-border/50 bg-muted/50 text-foreground",
                        )}
                      >
                        {m.text}
                      </div>
                      <span className="px-1 text-[9px] font-medium text-muted-foreground/60">
                        {formatTime(m.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <div className="shrink-0 border-t border-border/50 bg-background/50 backdrop-blur-md p-3">
            <div className="relative flex items-center">
              <Input
                value={draft}
                onChange={(ev) => setDraft(ev.target.value)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" && !ev.shiftKey) {
                    ev.preventDefault();
                    void submit();
                  }
                }}
                placeholder="Type a message..."
                maxLength={MAX_LENGTH}
                disabled={isSending}
                className="h-11 w-full rounded-full border-border/50 bg-muted/50 pl-4 pr-12 text-sm shadow-inner focus-visible:ring-1 focus-visible:ring-primary"
              />
              <Button
                type="button"
                size="icon"
                disabled={isSending || !draft.trim()}
                onClick={() => void submit()}
                aria-label="Send message"
                className="absolute right-1 top-1 bottom-1 size-9 shrink-0 rounded-full transition-transform active:scale-95"
              >
                {isSending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4 ml-0.5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group relative flex h-14 items-center gap-3 rounded-full bg-primary pl-5 pr-6 text-sm font-bold text-primary-foreground shadow-2xl shadow-primary/30 transition-all hover:scale-105 hover:bg-primary/90 active:scale-95"
          aria-label="Open match chat"
        >
          <div className="relative flex items-center justify-center">
            <MessageCircle className="size-6 transition-transform group-hover:scale-110" />
            {unread > 0 && (
              <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full border-2 border-primary bg-destructive text-[10px] font-black text-destructive-foreground animate-in zoom-in">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </div>
          <span className="tracking-wide">Match Chat</span>
        </button>
      )}
    </div>
  );
}
