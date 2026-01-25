import { cn } from "@/lib/utils";

interface LogoIconProps {
    className?: string;
}

/**
 * oneVone Play logo icon (hexagon shape)
 * Used in Navbar, Footer, and auth pages
 */
export function LogoIcon({ className }: LogoIconProps) {
    return (
        <svg
            className={cn("size-6 text-white", className)}
            fill="none"
            viewBox="0 0 48 48"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M24 4L4 14V34L24 44L44 34V14L24 4ZM24 10.5L38 17.5V30.5L24 37.5L10 30.5V17.5L24 10.5Z"
                fill="currentColor"
            />
        </svg>
    );
}

interface LogoProps {
    size?: "sm" | "md" | "lg";
    showText?: boolean;
    className?: string;
}

/**
 * Full logo with icon and optional text
 */
export function Logo({ size = "md", showText = true, className }: LogoProps) {
    const sizeClasses = {
        sm: "p-1.5",
        md: "p-2",
        lg: "p-3",
    };

    const iconSizes = {
        sm: "size-4",
        md: "size-6",
        lg: "size-8",
    };

    const textSizes = {
        sm: "text-lg",
        md: "text-2xl",
        lg: "text-3xl",
    };

    return (
        <div className={cn("flex items-center gap-3", className)}>
            <div className={cn("bg-primary rounded shadow-sm", sizeClasses[size])}>
                <LogoIcon className={iconSizes[size]} />
            </div>
            {showText && (
                <h2 className={cn("font-bold tracking-tight font-heading", textSizes[size])}>
                    <span className="text-primary">one</span>V
                    <span className="text-primary">one</span> Play
                </h2>
            )}
        </div>
    );
}
