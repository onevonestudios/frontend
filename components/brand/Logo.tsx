import { cn } from "@/lib/utils";
import { Gamepad2 } from "lucide-react";
import { BRAND_LOGO_URL } from "@/lib/constants";

interface LogoIconProps {
    className?: string;
}

/**
 * Legacy mark (gamepad) — rarely used; prefer {@link Logo} for brand.
 */
export function LogoIcon({ className }: LogoIconProps) {
    return <Gamepad2 className={cn("size-6 text-white", className)} />;
}

interface LogoProps {
    size?: "sm" | "md" | "lg";
    /** When false (e.g. collapsed sidebar), show a smaller wordmark */
    showText?: boolean;
    className?: string;
}

const wordmarkBySize = {
    sm: "h-8 w-auto max-w-[min(200px,55vw)] object-contain object-left sm:h-9",
    md: "h-10 w-auto max-w-[min(320px,65vw)] object-contain object-left sm:h-12",
    lg: "h-12 w-auto max-w-[min(360px,90vw)] object-contain object-left md:h-14",
};

const wordmarkCompact =
    "h-8 w-auto max-w-[min(104px,30vw)] object-contain object-center";

/**
 * Full wordmark from {@link BRAND_LOGO_URL} (`public/onevone-studios-logo.svg`).
 */
export function Logo({ size = "md", showText = true, className }: LogoProps) {
    return (
        <div className={cn("flex items-center shrink-0 min-w-0", className)}>
            <img
                src={BRAND_LOGO_URL}
                alt="oneVone studios"
                className={cn(showText ? wordmarkBySize[size] : wordmarkCompact)}
            />
        </div>
    );
}
