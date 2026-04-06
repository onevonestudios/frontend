"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { SpectatorChatMessageDto } from "@/lib/redux/features/leagues/leaguesApiSlice";
import { SpectatorEmojiPickerPanel } from "./SpectatorEmojiPicker";

interface SpectatorChatProps {
    messages: SpectatorChatMessageDto[];
    currentSpectatorId: string | null;
    /** When true, show history only (no composer). */
    readOnly?: boolean;
    disabled: boolean;
    onSendText: (text: string) => void;
    onSendEmoji: (emoji: string) => void;
    isSending: boolean;
}

export function SpectatorChat({
    messages,
    currentSpectatorId,
    readOnly = false,
    disabled,
    onSendText,
    onSendEmoji,
    isSending,
}: SpectatorChatProps) {
    const [draft, setDraft] = useState("");
    const [emojiOpen, setEmojiOpen] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length]);

    const submitText = () => {
        const t = draft.trim();
        if (!t || disabled || isSending) return;
        onSendText(t);
        setDraft("");
    };

    const pickEmoji = (e: string) => {
        if (disabled || isSending) return;
        onSendEmoji(e);
        setEmojiOpen(false);
    };

    const isMine = (m: SpectatorChatMessageDto) =>
        !!currentSpectatorId && m.spectatorId === currentSpectatorId;

    return (
        <div
            className={cn(
                "flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f19] sm:min-h-[320px]",
                "lg:min-h-0 lg:h-full lg:max-h-full",
            )}
        >
            <div className="shrink-0 border-b border-white/10 px-3 py-2 sm:px-4">
                <p
                    className={cn(
                        "text-[9px] font-black uppercase tracking-[0.2em]",
                        readOnly ? "text-sky-400/90" : "text-emerald-400/90",
                    )}
                >
                    {readOnly ? "Archive" : "Live"}
                </p>
                <h3 className="text-xs font-black uppercase tracking-tight text-white">Match chat</h3>
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4">
                {messages.length === 0 ? (
                    <p className="py-8 text-center text-[11px] text-white/40">
                        {readOnly ? "No messages during this match." : "Be the first to react."}
                    </p>
                ) : (
                    messages.map((m) => {
                        const mine = isMine(m);
                        return (
                            <div
                                key={m.id}
                                className={cn("flex w-full", mine ? "justify-end" : "justify-start")}
                            >
                                <div
                                    className={cn(
                                        "flex max-w-[min(100%,18rem)] flex-col gap-0.5",
                                        mine ? "items-end" : "items-start",
                                    )}
                                >
                                    <span
                                        className={cn(
                                            "px-1 text-[8px] font-bold uppercase tracking-wide",
                                            mine ? "text-primary/75" : "text-white/45",
                                        )}
                                    >
                                        {mine ? "You" : (m.displayLabel ?? "Fan")}
                                    </span>
                                    {m.kind === "EMOJI" && m.emoji ? (
                                        <div
                                            className={cn(
                                                "inline-flex min-h-[2.5rem] min-w-[2.5rem] items-center justify-center rounded-3xl px-2 py-1.5",
                                                mine
                                                    ? "bg-primary/25 text-primary-foreground"
                                                    : "bg-white/[0.12] text-white",
                                            )}
                                        >
                                            <span className="text-[2rem] leading-none select-none">{m.emoji}</span>
                                        </div>
                                    ) : (
                                        <div
                                            className={cn(
                                                "rounded-2xl border px-2.5 py-1.5 shadow-sm",
                                                mine
                                                    ? "rounded-br-md border-primary/30 bg-primary/20 text-right"
                                                    : "rounded-bl-md border-white/10 bg-white/[0.08] text-left",
                                            )}
                                        >
                                            <p className="text-xs leading-snug text-white/90">{m.text}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={bottomRef} />
            </div>
            {!readOnly ? (
                <div className="shrink-0 border-t border-white/10 p-2.5 sm:p-3">
                    <div className="flex items-center gap-1.5">
                        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={disabled || isSending}
                                    className={cn(
                                        "h-9 w-9 shrink-0 rounded-lg text-white/60 hover:bg-white/10 hover:text-white",
                                        emojiOpen && "bg-white/10 text-primary",
                                    )}
                                    aria-label="Open emoji picker"
                                    aria-expanded={emojiOpen}
                                >
                                    <Smile className="size-[1.125rem]" strokeWidth={2} />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent
                                align="start"
                                side="top"
                                sideOffset={10}
                                className={cn(
                                    "border-white/10 bg-[#141a24] p-0 shadow-xl",
                                    "data-[state=open]:animate-in data-[state=closed]:animate-out",
                                )}
                                onOpenAutoFocus={(ev) => ev.preventDefault()}
                            >
                                <SpectatorEmojiPickerPanel
                                    disabled={disabled}
                                    isSending={isSending}
                                    pickerOpen={emojiOpen}
                                    onPick={pickEmoji}
                                />
                            </PopoverContent>
                        </Popover>
                        <Input
                            value={draft}
                            onChange={(ev) => setDraft(ev.target.value)}
                            onKeyDown={(ev) => {
                                if (ev.key === "Enter" && !ev.shiftKey) {
                                    ev.preventDefault();
                                    submitText();
                                }
                            }}
                            placeholder="Message"
                            maxLength={280}
                            disabled={disabled || isSending}
                            className="h-9 min-w-0 flex-1 border-white/10 bg-white/[0.06] text-xs text-white placeholder:text-white/35"
                        />
                        <Button
                            type="button"
                            size="icon"
                            disabled={disabled || isSending || !draft.trim()}
                            onClick={submitText}
                            className="h-9 w-9 shrink-0 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
                            aria-label="Send message"
                        >
                            <Send className="size-3.5" />
                        </Button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
