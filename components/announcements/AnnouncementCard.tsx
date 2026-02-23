import { cn } from "@/lib/utils";
import { format, differenceInHours } from "date-fns";
import { Pin, Calendar, X, Megaphone, Trophy, ChevronDown, ChevronUp } from "lucide-react";
import { Announcement, useDismissAnnouncementMutation } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface AnnouncementCardProps {
    announcement: Announcement;
    showLeagueBadge?: boolean;
    dismissible?: boolean;
}

export function AnnouncementCard({ announcement: a, showLeagueBadge = false, dismissible = true }: AnnouncementCardProps) {
    const [dismiss, { isLoading: isDismissing }] = useDismissAnnouncementMutation();
    const [isExpanded, setIsExpanded] = useState(false);

    const handleDismiss = () => {
        if (isDismissing) return;
        dismiss(a.id);
    };
    const isNew = differenceInHours(new Date(), new Date(a.createdAt)) < 24;
    const isLongText = a.body.length > 150;

    return (
        <div className={cn(
            "group relative overflow-hidden rounded-2xl border transition-all duration-300",
            "hover:shadow-md hover:-translate-y-0.5",
            a.pinned 
                ? "bg-gradient-to-br from-primary/10 via-card to-card border-primary/30 shadow-sm" 
                : "bg-card border-border/50 hover:border-primary/20"
        )}>
            {/* Pinned Indicator Background */}
            {a.pinned && (
                <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none">
                    <Pin className="size-12 text-primary rotate-45" />
                </div>
            )}

            <div className="flex flex-col h-full p-5 gap-3 relative z-10">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                             {a.scope === 'GLOBAL' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                    <Megaphone className="size-3" /> Global
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                    <Trophy className="size-3" /> {a.league?.name || 'League'}
                                </span>
                            )}
                            
                            {isNew && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wide bg-primary text-primary-foreground shadow-sm animate-pulse">
                                    New
                                </span>
                            )}
                            {a.pinned && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-primary/10 text-primary border border-primary/20">
                                    <Pin className="size-3" /> Pinned
                                </span>
                            )}
                        </div>
                        <h4 className={cn(
                            "font-bold text-lg leading-tight tracking-tight",
                            a.pinned ? "text-primary" : "text-foreground"
                        )}>
                            {a.title}
                        </h4>
                    </div>
                    {dismissible && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0 size-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            onClick={handleDismiss}
                            disabled={isDismissing}
                            aria-label="Dismiss announcement"
                        >
                            <X className="size-4" />
                        </Button>
                    )}
                </div>

                {/* Body */}
                <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className={cn(
                        "text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap transition-all duration-300",
                        !isExpanded && isLongText && "line-clamp-3"
                    )}>
                        {a.body}
                    </p>
                    {isLongText && (
                        <button 
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-xs font-bold text-primary hover:underline mt-1 flex items-center gap-1"
                        >
                            {isExpanded ? (
                                <>Show less <ChevronUp className="size-3" /></>
                            ) : (
                                <>Read more <ChevronDown className="size-3" /></>
                            )}
                        </button>
                    )}
                </div>

                {/* Footer */}
                <div className="mt-auto pt-3 flex items-center justify-between border-t border-border/30">
                    <div className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground/70">
                        <Calendar className="size-3" />
                        <span>{format(new Date(a.createdAt), "MMM d, yyyy")}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
