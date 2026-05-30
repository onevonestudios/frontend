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
import { Textarea } from "@/components/ui/textarea";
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
  const textareaRef = useRef<HTMLTextAreaElement>(null);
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

  // Auto-resize textarea
  const handleInput = useCallback((ev: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(ev.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, []);

  useEffect(() => {
    if (draft === "" && textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [draft]);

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
      <DialogContent className="flex h-[36rem] max-h-[85dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-md bg-slate-50 dark:bg-slate-950">
        <DialogHeader className="shrink-0 border-b border-border/40 bg-background px-4 py-3.5 space-y-0 text-left shadow-sm z-10">
          <DialogTitle className="flex items-center gap-3 text-base font-semibold">
            <div className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <MessageCircle className="size-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="truncate text-foreground">
                {opponentName ? opponentName : "Match Chat"}
              </span>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {opponentName ? "Match Chat" : "Coordinate your match"}
              </span>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
          {isLoading && messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Loader2 className="size-6 animate-spin text-primary/50" />
            </div>
          ) : orderedMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-3">
              <div className="size-12 rounded-full bg-background border border-border/50 shadow-sm flex items-center justify-center">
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
                    !showHeader ? "mt-1" : "mt-4",
                  )}
                >
                  <div
                    className={cn(
                      "flex max-w-[85%] flex-col",
                      mine ? "items-end" : "items-start",
                    )}
                  >
                    {showHeader && (
                      <span
                        className={cn(
                          "mb-1 flex items-center gap-1.5 px-1 text-[11px] font-medium tracking-wide",
                          m.isAdmin
                            ? "text-amber-600 dark:text-amber-400"
                            : mine
                              ? "text-muted-foreground"
                              : "text-foreground/70",
                        )}
                      >
                        {m.isAdmin ? <ShieldCheck className="size-3.5" /> : null}
                        {mine ? "You" : m.senderName}
                        {m.isAdmin ? " · Admin" : ""}
                      </span>
                    )}
                    <div
                      className={cn(
                        "relative overflow-hidden shadow-sm text-[15px] leading-relaxed",
                        m.isAdmin
                          ? "rounded-2xl border border-amber-200/60 bg-amber-50/80 text-amber-950 dark:border-amber-700/50 dark:bg-amber-900/20 dark:text-amber-100"
                          : mine
                            ? "rounded-2xl bg-primary text-primary-foreground"
                            : "rounded-2xl border border-border/40 bg-card text-card-foreground",
                        mine 
                          ? (showHeader ? "rounded-br-sm" : "rounded-r-sm") 
                          : (showHeader ? "rounded-bl-sm" : "rounded-l-sm")
                      )}
                    >
                      {m.imageUrl ? (
                        <a
                          href={m.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                          aria-label="Open image in new tab"
                        >
                          <Image
                            src={m.imageUrl}
                            alt={m.text ? m.text : "Chat image attachment"}
                            width={400}
                            height={400}
                            unoptimized
                            className={cn(
                              "block h-auto max-h-80 w-full object-cover transition-transform hover:scale-[1.02]",
                              m.text ? "border-b border-border/10" : ""
                            )}
                          />
                        </a>
                      ) : null}
                      {m.text ? (
                        <div className="whitespace-pre-wrap break-words px-3.5 py-2">
                          {m.text}
                        </div>
                      ) : null}
                    </div>
                    <span 
                      className={cn(
                        "mt-1 flex items-center gap-1 px-1 text-[10px] font-medium text-muted-foreground/60",
                        mine ? "justify-end" : "justify-start"
                      )}
                    >
                      {formatTime(m.createdAt)}
                      {mine && !m.isAdmin ? (
                        m.isRead ? (
                          <CheckCheck
                            className="size-3.5 text-primary"
                            aria-label="Read by opponent"
                          />
                        ) : (
                          <Check
                            className="size-3.5"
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

        <div className="shrink-0 border-t border-border/40 bg-background p-3 sm:p-4 z-10 shadow-[0_-4px_10px_rgba(0,0,0,0.02)]">
          {pendingImage ? (
            <div className="mb-3 flex items-center gap-3 rounded-xl border border-border/50 bg-muted/30 p-2 pr-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border/50">
                <Image
                  src={pendingImage.previewUrl}
                  alt="Selected attachment preview"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{pendingImage.file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(pendingImage.file.size / 1024).toFixed(0)} KB
                </p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={clearPendingImage}
                aria-label="Remove selected image"
                className="size-8 shrink-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <X className="size-4" />
              </Button>
            </div>
          ) : null}
          <div className="flex items-end gap-2">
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
              className="mb-0.5 size-9 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ImagePlus className="size-5" />
            </Button>
            <div className="relative flex-1">
              <Textarea
                ref={textareaRef}
                value={draft}
                onChange={handleInput}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter" && !ev.shiftKey) {
                    ev.preventDefault();
                    void submit();
                  }
                }}
                placeholder={pendingImage ? "Add a caption..." : "Type a message..."}
                maxLength={MAX_LENGTH}
                disabled={isBusy}
                className="min-h-[44px] max-h-[120px] w-full resize-none rounded-2xl border-border/50 bg-muted/50 py-3 pl-4 pr-12 text-sm focus-visible:ring-1 focus-visible:ring-primary scrollbar-thin"
                rows={1}
              />
              <Button
                type="button"
                size="icon"
                disabled={isBusy || (!draft.trim() && !pendingImage)}
                onClick={() => void submit()}
                aria-label="Send message"
                className={cn(
                  "absolute bottom-1.5 right-1.5 size-8 shrink-0 rounded-full transition-all duration-200",
                  draft.trim() || pendingImage 
                    ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-95" 
                    : "bg-muted text-muted-foreground hover:bg-muted"
                )}
              >
                {isBusy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" style={{ marginLeft: draft.trim() || pendingImage ? '2px' : '0' }} />
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
