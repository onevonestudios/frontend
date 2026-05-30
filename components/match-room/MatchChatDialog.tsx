"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { MessageCircle, Send, ShieldCheck, Loader2, Check, CheckCheck, ImagePlus, X } from "lucide-react";
import {
  useGetMatchChatQuery,
  useSendMatchChatMutation,
  useSendMatchChatImageMutation,
  useMarkMatchChatReadMutation,
  type MatchRoomChatMessageDto,
} from "@/lib/redux/features/match-room/matchRoomApiSlice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface MatchChatDialogProps {
  matchId: string;
  currentUserId: string;
  /** Opponent's display name, shown in the dialog header. */
  opponentName?: string;
  /** Optional custom trigger element */
  customTrigger?: React.ReactNode;
}

const MAX_LENGTH = 2000;
const POLL_INTERVAL_MS = 4000;
/** Client-side guard before upload — backend still enforces its own size cap. */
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

/**
 * Pre-match chat with the opponent, launched from a fixture card. Backed by the same
 * match-room chat thread (keyed by matchId), so the conversation continues seamlessly
 * once players enter the match room. Polls while open for near-real-time delivery.
 */
export function MatchChatDialog({ matchId, currentUserId, opponentName, customTrigger }: MatchChatDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<MatchRoomChatMessageDto[]>([]);
  const [pendingImage, setPendingImage] = useState<{ file: File; previewUrl: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useGetMatchChatQuery(
    { matchId, limit: 50 },
    { skip: !isOpen, pollingInterval: isOpen ? POLL_INTERVAL_MS : 0 },
  );
  const [sendMessage, { isLoading: isSending }] = useSendMatchChatMutation();
  const [sendImage, { isLoading: isSendingImage }] = useSendMatchChatImageMutation();
  const [markChatRead] = useMarkMatchChatReadMutation();
  const isBusy = isSending || isSendingImage;

  useEffect(() => {
    if (data?.messages) {
      setMessages((prev) => mergeMessages(prev, data.messages));
    }
  }, [data]);

  // Mark every non-self message as read whenever the dialog is open and the
  // backend reports unread messages. Runs on open and again on each poll tick
  // so a message that arrives mid-dialog clears the badge / dodges the 2-min
  // unread-email cron without the user having to close + reopen.
  useEffect(() => {
    if (!isOpen) return;
    if ((data?.unreadCount ?? 0) <= 0) return;
    void markChatRead({ matchId }).unwrap().catch(() => {
      // Swallow: a transient read-mark failure is non-fatal; the next poll tick retries.
    });
  }, [isOpen, data?.unreadCount, matchId, markChatRead]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages.length]);

  const orderedMessages = useMemo(() => messages, [messages]);

  // Revoke the object URL when the staged image is cleared or swapped, to
  // avoid leaking blob: URLs across the dialog's lifetime.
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
          matchId,
          file: pendingImage.file,
          caption: caption || undefined,
        }).unwrap();
        setMessages((prev) => mergeMessages(prev, [created]));
        setDraft("");
        clearPendingImage();
        return;
      }
      if (!caption) return;
      const created = await sendMessage({ matchId, text: caption }).unwrap();
      setMessages((prev) => mergeMessages(prev, [created]));
      setDraft("");
    } catch (err) {
      const e = err as { data?: { message?: string } };
      toast.error(e?.data?.message || "Could not send message");
    }
  }, [draft, isBusy, pendingImage, sendMessage, sendImage, matchId, clearPendingImage]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {customTrigger ? customTrigger : (
          <button
            type="button"
            aria-label={opponentName ? `Chat with ${opponentName}` : "Chat with opponent"}
            title="Chat with opponent"
            className="inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
          >
            <MessageCircle className="size-3.5" />
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="flex h-[34rem] max-h-[85dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="shrink-0 border-b border-border/50 bg-muted/30 px-4 py-3 space-y-0 text-left">
          <DialogTitle className="flex items-center gap-2 text-sm font-bold">
            <span className="size-7 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
              <MessageCircle className="size-3.5 text-primary" />
            </span>
            <span className="truncate">
              {opponentName ? `Chat with ${opponentName}` : "Match Chat"}
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
          {isLoading && messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Loader2 className="size-6 animate-spin text-primary/50" />
            </div>
          ) : orderedMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-3">
              <div className="size-12 rounded-full bg-muted flex items-center justify-center">
                <MessageCircle className="size-6 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium text-muted-foreground max-w-[14rem]">
                No messages yet. Coordinate kick-off with your opponent.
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
                    !showHeader && "mt-1",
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
                        {m.isAdmin ? <ShieldCheck className="size-3" /> : null}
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
                          <Check
                            className="size-3"
                            aria-label="Sent"
                          />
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
                // Reset the value so re-selecting the same file still fires onChange.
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
      </DialogContent>
    </Dialog>
  );
}
