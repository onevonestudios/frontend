import { cn } from "@/lib/utils";
import { Gamepad2 } from "lucide-react";

interface LogoIconProps {
    className?: string;
}

/**
 * oneVoneStudios logo icon (Gamepad2)
 * Used in Navbar, Footer, and auth pages
 */
export function LogoIcon({ className }: LogoIconProps) {
    return (
        <Gamepad2 className={cn("size-6 text-white", className)} />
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
            <div className={cn("bg-primary rounded-full shadow-sm", sizeClasses[size])}>
                <LogoIcon className={iconSizes[size]} />
            </div>
            {showText && (
                <div className={cn("font-bold tracking-tight font-heading normal-case flex items-start text-foreground ml-[-0.5rem]", textSizes[size])}>
                    <div className="flex items-center leading-none">
                        <span className="text-primary">oneV</span>
                    </div>
                    <div className="flex flex-col leading-none">
                        <span className="text-primary">one</span>
                        <div className="flex w-full justify-between text-[0.3em] font-black text-primary uppercase mt-0.5 opacity-90 tracking-widest text-gradient-primary">
                            <span>s</span><span>t</span><span>u</span><span>d</span><span>i</span><span>o</span><span>s</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
