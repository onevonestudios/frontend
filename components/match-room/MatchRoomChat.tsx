"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { MessageCircle, Send, ShieldCheck, X, Loader2, Check, CheckCheck, ImagePlus } from "lucide-react";
import { useSocket } from "@/lib/socket/SocketProvider";
import {
  useGetMatchRoomChatQuery,
  useSendMatchRoomChatMutation,
  useSendMatchRoomChatImageMutation,
  useMarkMatchRoomChatReadMutation,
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
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_IMAGE_MIMES = ["image/png", "image/jpeg", "image/jpg"];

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
  const [pendingImage, setPendingImage] = useState<{ file: File; previewUrl: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useGetMatchRoomChatQuery(
    { roomCode, limit: 50 },
    { skip: !roomCode },
  );
  const [sendMessage, { isLoading: isSending }] = useSendMatchRoomChatMutation();
  const [sendImage, { isLoading: isSendingImage }] = useSendMatchRoomChatImageMutation();
  const [markChatRead] = useMarkMatchRoomChatReadMutation();
  const isBusy = isSending || isSendingImage;

  // Seed local state from the REST history once it loads.
  useEffect(() => {
    if (data?.messages) {
      setMessages((prev) => mergeMessages(prev, data.messages));
    }
  }, [data]);

  // While closed, surface the server's unread count on the floating button so
  // the badge reflects messages that arrived in earlier sessions (not just
  // socket pushes received during this mount).
  useEffect(() => {
    if (isOpen) return;
    if (typeof data?.unreadCount === "number") {
      setUnread(data.unreadCount);
    }
  }, [isOpen, data?.unreadCount]);

  // When opened, ask the server to mark every non-self message as read so the
  // 2-minute unread-email cron skips them and other surfaces (fixture-card
  // badge in the league page) clear immediately.
  useEffect(() => {
    if (!isOpen || !roomCode) return;
    void markChatRead({ roomCode }).unwrap().catch(() => {
      // Transient: the next open / poll tick will retry.
    });
  }, [isOpen, roomCode, markChatRead]);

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

  useEffect(() => {
    return () => {
      if (pendingImage) URL.revokeObjectURL(pendingImage.previewUrl);
    };
  }, [pendingImage]);

  const handleFileSelected = useCallback((file: File | null) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_MIMES.includes(file.type)) {
      toast.error("Only PNG or JPG images are supported");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(`Image must be at most ${MAX_IMAGE_BYTES / (1024 * 1024)}MB`);
      return;
    }
    setPendingImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return { file, previewUrl: URL.createObjectURL(file) };
    });
  }, []);

  const clearPendingImage = useCallback(() => {
    setPendingImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const submit = useCallback(async () => {
    if (isBusy) return;
    const caption = draft.trim();
    try {
      if (pendingImage) {
        const created = await sendImage({
          roomCode,
          file: pendingImage.file,
          caption: caption || undefined,
        }).unwrap();
        setMessages((prev) => mergeMessages(prev, [created]));
        setDraft("");
        clearPendingImage();
        return;
      }
      if (!caption) return;
      const created = await sendMessage({ roomCode, text: caption }).unwrap();
      setMessages((prev) => mergeMessages(prev, [created]));
      setDraft("");
    } catch (err) {
      const e = err as { data?: { message?: string } };
      toast.error(e?.data?.message || "Could not send message");
    }
  }, [draft, isBusy, pendingImage, sendMessage, sendImage, roomCode, clearPendingImage]);

  return (
    <div className="fixed right-5 top-24 z-50 flex flex-col items-end gap-4 print:hidden">
      {isOpen && (
        <div className="flex h-[36rem] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-2xl border border-border/50 bg-card shadow-xl animate-in slide-in-from-bottom-4 fade-in duration-200">
          <div className="flex shrink-0 items-center justify-between border-b border-border/50 bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                <MessageCircle className="size-4 text-primary" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-foreground leading-none mb-1">
                  Match Chat
                </h3>
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "inline-block size-1.5 rounded-full",
                      connected ? "bg-emerald-500" : "bg-muted-foreground/40",
                    )}
                  />
                  <p className="truncate text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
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
              className="size-8 shrink-0 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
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
                          "overflow-hidden shadow-sm text-sm leading-relaxed",
                          m.isAdmin
                            ? "rounded-2xl rounded-bl-sm border border-amber-300/60 bg-amber-50 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100"
                            : mine
                              ? "rounded-2xl rounded-br-sm bg-primary text-primary-foreground"
                              : "rounded-2xl rounded-bl-sm border border-border/50 bg-muted/50 text-foreground",
                        )}
                      >
                        {m.imageUrl ? (
                          <a
                            href={m.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            aria-label="Open image in new tab"
                          >
                            <Image
                              src={m.imageUrl}
                              alt={m.text ? m.text : "Chat image attachment"}
                              width={320}
                              height={320}
                              unoptimized
                              className="block h-auto max-h-72 w-full object-cover"
                            />
                          </a>
                        ) : null}
                        {m.text ? (
                          <div className="whitespace-pre-wrap break-words px-4 py-2.5">
                            {m.text}
                          </div>
                        ) : null}
                      </div>
                      <span className="flex items-center gap-1 px-1 text-[9px] font-medium text-muted-foreground/60">
                        {formatTime(m.createdAt)}
                        {mine && !m.isAdmin ? (
                          m.isRead ? (
                            <CheckCheck
                              className="size-3 text-primary"
                              aria-label="Read by opponent"
                            />
                          ) : (
                            <Check className="size-3" aria-label="Sent" />
                          )
                        ) : null}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <div className="shrink-0 border-t border-border/50 bg-muted/30 p-3 space-y-2">
            {pendingImage ? (
              <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-background p-2">
                <Image
                  src={pendingImage.previewUrl}
                  alt="Selected attachment preview"
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 rounded-md object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{pendingImage.file.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {(pendingImage.file.size / 1024).toFixed(0)} KB · add an optional caption below
                  </p>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={clearPendingImage}
                  aria-label="Remove selected image"
                  className="size-7 shrink-0 rounded-md text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </Button>
              </div>
            ) : null}
            <div className="relative flex items-center gap-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_MIMES.join(",")}
                className="hidden"
                onChange={(ev) => {
                  handleFileSelected(ev.target.files?.[0] ?? null);
                  ev.target.value = "";
                }}
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
                disabled={isBusy}
                aria-label="Attach image"
                title="Attach image"
                className="size-9 shrink-0 rounded-lg text-muted-foreground hover:bg-muted hover:text-primary"
              >
                <ImagePlus className="size-4" />
              </Button>
              <Input
                value={draft}
                onChange={(ev) => setDraft(ev.target.value)}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" && !ev.shiftKey) {
                    ev.preventDefault();
                    void submit();
                  }
                }}
                placeholder={pendingImage ? "Add a caption..." : "Type a message..."}
                maxLength={MAX_LENGTH}
                disabled={isBusy}
                className="h-10 w-full rounded-xl border-border/50 bg-background pl-3 pr-10 text-sm focus-visible:ring-1 focus-visible:ring-primary"
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                disabled={isBusy || (!draft.trim() && !pendingImage)}
                onClick={() => void submit()}
                aria-label="Send message"
                className="absolute right-1 top-1 bottom-1 size-8 shrink-0 rounded-lg transition-transform active:scale-95"
              >
                {isBusy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4 text-primary" />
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
          className="group relative flex h-12 items-center gap-2.5 rounded-full bg-primary pl-4 pr-5 text-sm font-bold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 active:scale-95"
          aria-label="Open match chat"
        >
          <div className="relative flex items-center justify-center">
            <MessageCircle className="size-5 transition-transform group-hover:scale-110" />
            {unread > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full border-2 border-primary bg-destructive text-[9px] font-bold text-destructive-foreground animate-in zoom-in">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </div>
          <span>Match Chat</span>
        </button>
      )}
    </div>
  );
}
