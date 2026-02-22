import { cn } from "@/lib/utils";
import { format, differenceInHours } from "date-fns";
import { Pin, Calendar, X } from "lucide-react";
import { Announcement, useDismissAnnouncementMutation } from "@/lib/redux/features/announcements/announcementsApiSlice";
import { Button } from "@/components/ui/button";

interface AnnouncementCardProps {
    announcement: Announcement;
    showLeagueBadge?: boolean;
    dismissible?: boolean;
}

export function AnnouncementCard({ announcement: a, showLeagueBadge = false, dismissible = true }: AnnouncementCardProps) {
    const [dismiss, { isLoading: isDismissing }] = useDismissAnnouncementMutation();

    const handleDismiss = () => {
        if (isDismissing) return;
        dismiss(a.id);
    };
    const isNew = differenceInHours(new Date(), new Date(a.createdAt)) < 24;

    return (
        <div className={cn(
            "group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300",
            "hover:shadow-md hover:-translate-y-0.5",
            a.pinned 
                ? "bg-gradient-to-br from-primary/5 to-card border-primary/30 shadow-sm" 
                : "bg-card border-border/50 hover:border-primary/20"
        )}>
            {/* Pinned Indicator Background */}
            {a.pinned && (
                <div className="absolute top-0 right-0 p-3">
                    <Pin className="size-4 text-primary/40 rotate-45" />
                </div>
            )}

            <div className="flex flex-col h-full gap-3">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 pr-6">
                    <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            {isNew && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wide bg-blue-500 text-white shadow-sm animate-pulse">
                                    New
                                </span>
                            )}
                            {a.pinned && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-primary/10 text-primary border border-primary/20">
                                    <Pin className="size-3" /> Pinned
                                </span>
                            )}
                            {showLeagueBadge && a.scope === 'LEAGUE' && a.league && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-muted text-muted-foreground border border-border">
                                    {a.league.name}
                                </span>
                            )}
                        </div>
                        <h4 className={cn(
                            "font-bold text-base leading-tight",
                            a.pinned ? "text-primary" : "text-foreground"
                        )}>
                            {a.title}
                        </h4>
                    </div>
                    {dismissible && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0 size-8 text-muted-foreground hover:text-foreground opacity-70 hover:opacity-100"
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
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                        {a.body}
                    </p>
                </div>

                {/* Footer */}
                <div className="mt-auto pt-3 flex items-center justify-between border-t border-border/30">
                    <div className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground/70">
                        <Calendar className="size-3" />
                        <span>{format(new Date(a.createdAt), "MMM d, yyyy")}</span>
                    </div>
                    {/* Optional: Add 'Read more' if we truncate text later, or other actions */}
                </div>
            </div>
        </div>
    );
}
