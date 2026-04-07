"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Clock, Flag, PartyPopper, Smile, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  SPECTATOR_ALLOWED_EMOJI_SET,
  SPECTATOR_EMOJI_GROUPS,
  type SpectatorEmojiGroupId,
} from "@/lib/spectator-chat-emojis.data";

const RECENT_STORAGE_KEY = "onevone-spectator-emoji-recent-v2";
const MAX_RECENT = 28;

type TabId = "recent" | SpectatorEmojiGroupId;

function readStoredRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is string => typeof x === "string" && SPECTATOR_ALLOWED_EMOJI_SET.has(x),
    );
  } catch {
    return [];
  }
}

const TAB_CONFIG: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "recent", label: "Recent", icon: Clock },
  { id: "smileys", label: "Smileys & people", icon: Smile },
  { id: "sports", label: "Sports & games", icon: Trophy },
  { id: "celebrate", label: "Celebrate", icon: PartyPopper },
  { id: "flags", label: "Flags", icon: Flag },
];

interface SpectatorEmojiPickerPanelProps {
    disabled: boolean;
    isSending: boolean;
    /** When true, reload recent list from storage (popover open). */
    pickerOpen: boolean;
    onPick: (emoji: string) => void;
}

export function SpectatorEmojiPickerPanel({
    disabled,
    isSending,
    pickerOpen,
    onPick,
}: SpectatorEmojiPickerPanelProps) {
    const [tab, setTab] = useState<TabId>("recent");
    const [recent, setRecent] = useState<string[]>([]);

    useEffect(() => {
        if (pickerOpen) {
            setRecent(readStoredRecent());
        }
    }, [pickerOpen]);

    const pushRecent = useCallback((emoji: string) => {
        if (!SPECTATOR_ALLOWED_EMOJI_SET.has(emoji)) return;
        setRecent((prev) => {
            const next = [emoji, ...prev.filter((x) => x !== emoji)].slice(0, MAX_RECENT);
            try {
                window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
            } catch {
                /* ignore quota */
            }
            return next;
        });
    }, []);

    const handlePick = useCallback(
        (emoji: string) => {
            if (disabled || isSending) return;
            pushRecent(emoji);
            onPick(emoji);
        },
        [disabled, isSending, onPick, pushRecent],
    );

    const activeEmojis = useMemo(() => {
        if (tab === "recent") return recent;
        const g = SPECTATOR_EMOJI_GROUPS.find((x) => x.id === tab);
        return g ? [...g.emojis] : [];
    }, [tab, recent]);

    const sectionLabel = TAB_CONFIG.find((t) => t.id === tab)?.label ?? "";

    const gridEmojiClass = tab === "flags" ? "text-lg" : "text-xl";

    return (
        <div className="flex max-h-[min(52vh,340px)] w-[min(100vw-1.5rem,19rem)] flex-col overflow-hidden p-0">
            <div className="shrink-0 px-2.5 pt-2 pb-1">
                <p className="text-[8px] font-black uppercase tracking-widest text-slate-500">{sectionLabel}</p>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
                {tab === "recent" && activeEmojis.length === 0 ? (
                    <p className="px-1 py-6 text-center text-[11px] leading-snug text-slate-500">
                        No recent emoji yet. Open another tab and tap one — it will show up here.
                    </p>
                ) : (
                    <div
                        className="grid grid-cols-7 gap-0.5"
                        role="grid"
                        aria-label={`${sectionLabel} emoji`}
                    >
                        {activeEmojis.map((e) => (
                            <button
                                key={`${tab}-${e}`}
                                type="button"
                                disabled={disabled || isSending}
                                onClick={() => handlePick(e)}
                                className={cn(
                                    "flex aspect-square max-h-10 items-center justify-center rounded-lg transition-colors",
                                    "hover:bg-slate-100 active:scale-95",
                                    "disabled:pointer-events-none disabled:opacity-40",
                                    gridEmojiClass,
                                )}
                                aria-label={`Send ${e}`}
                            >
                                <span className="leading-none select-none">{e}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <div
                role="tablist"
                aria-label="Emoji categories"
                className="flex shrink-0 border-t border-slate-200 bg-slate-50"
            >
                {TAB_CONFIG.map(({ id, label, icon: Icon }) => {
                    const selected = tab === id;
                    return (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={selected}
                            aria-label={label}
                            onClick={() => setTab(id)}
                            className={cn(
                                "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-slate-500 transition-colors",
                                "hover:text-slate-800",
                                selected && "text-primary",
                            )}
                        >
                            <Icon className="size-[1.05rem] shrink-0" strokeWidth={selected ? 2.25 : 2} />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
