interface AuthDividerProps {
    text?: string;
}

/**
 * Divider with centered text, used between OAuth and email form
 */
export function AuthDivider({ text = "Or with email" }: AuthDividerProps) {
    return (
        <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                {text}
            </span>
            <div className="flex-1 h-px bg-border" />
        </div>
    );
}
