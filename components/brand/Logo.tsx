import { cn } from "@/lib/utils";
import { BRAND_LOGO_URL } from "@/lib/constants";

interface LogoIconProps {
    className?: string;
}

export function LogoIcon({ className }: LogoIconProps) {
    // eslint-disable-next-line @next/next/no-img-element -- local vector artwork
    return <img src="/onevone-icon.svg" alt="oneVone Studios" className={cn("size-6", className)} />;
}

interface LogoProps {
    size?: "sm" | "md" | "lg";
    /** Show only the controller in compact spaces. */
    showText?: boolean;
    className?: string;
}

const wordmarkBySize = {
    sm: "h-auto w-[124px] max-w-[30vw] sm:w-[136px] lg:max-w-[12.5vw]",
    md: "h-10 w-auto max-w-[min(320px,65vw)] object-contain object-left sm:h-12",
    lg: "h-12 w-auto max-w-[min(360px,90vw)] object-contain object-left md:h-14",
};

/**
 * Full wordmark from {@link BRAND_LOGO_URL} (`public/onevone-studios-logo.svg`).
 */
export function Logo({ size = "md", showText = true, className }: LogoProps) {
    return (
        <div className={cn("flex items-center shrink-0 min-w-0", className)}>
            {showText ? (
                // eslint-disable-next-line @next/next/no-img-element -- local vector artwork
                <img
                    src={BRAND_LOGO_URL}
                    alt="oneVone Studios"
                    className={wordmarkBySize[size]}
                />
            ) : <LogoIcon className="size-10" />}
        </div>
    );
}
