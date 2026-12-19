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
                "flex min-h-[280px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white max-h-[65vh] sm:min-h-[320px]",
                "lg:min-h-0 lg:h-full lg:max-h-full",
            )}
        >
            <div className="shrink-0 border-b border-slate-200 bg-[#101d30] p-4">
                <p
                    className={cn(
                        "text-[9px] font-black uppercase tracking-[0.2em]",
                        readOnly ? "text-[#e3d8ff]" : "text-[#baf4e8]",
                    )}
                >
                    {readOnly ? "Archive" : "Live"}
                </p>
                <h3 className="text-2xl font-extrabold normal-case tracking-[-.055em] text-white">Match chat</h3>
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4">
                {messages.length === 0 ? (
                    <p className="py-8 text-center text-[11px] text-slate-500">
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
                                            "px-1 text-[10px] font-bold uppercase tracking-wide",
                                            mine ? "text-teal-800" : "text-slate-500",
                                        )}
                                    >
                                        {mine ? "You" : (m.displayLabel ?? "Fan")}
                                    </span>
                                    {m.kind === "EMOJI" && m.emoji ? (
                                        <div
                                            className={cn(
                                                "inline-flex min-h-[2.5rem] min-w-[2.5rem] items-center justify-center rounded-3xl px-2 py-1.5",
                                                mine
                                                    ? "bg-primary/15 text-slate-900"
                                                    : "bg-slate-100 text-slate-900",
                                            )}
                                        >
                                            <span className="text-[2rem] leading-none select-none">{m.emoji}</span>
                                        </div>
                                    ) : (
                                        <div
                                            className={cn(
                                                "rounded-2xl border px-2.5 py-1.5 shadow-sm",
                                                mine
                                                    ? "rounded-br-md border-transparent bg-[#baf4e8] text-right"
                                                    : "rounded-bl-md border-transparent bg-[#e3d8ff] text-left",
                                            )}
                                        >
                                            <p className="text-sm leading-snug text-[#101d30] [overflow-wrap:anywhere]">{m.text}</p>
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
                <div className="shrink-0 border-t border-slate-200 bg-slate-50/80 p-2.5 sm:p-3">
                    <div className="flex items-center gap-1.5">
                        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={disabled || isSending}
                                    className={cn(
                                        "h-9 w-9 shrink-0 rounded-lg text-slate-500 hover:bg-slate-200/80 hover:text-slate-900",
                                        emojiOpen && "bg-slate-200/80 text-primary",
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
                                    "border-slate-200 bg-white p-0 shadow-xl",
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
                            className="h-9 min-w-0 flex-1 border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400"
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
