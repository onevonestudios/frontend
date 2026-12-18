"use client";

import { cn } from "@/lib/utils";
import { Trophy, Star, ShieldCheck, Ticket, Fingerprint, QrCode, Crown, Info } from "lucide-react";
import { useState, useRef } from "react";

interface PromotionalCardVIPProps {
    skillTier: string;
    tierType: string;
    valueCoins: number;
    currency: string;
    status: string;
    label?: string;
    /** Public verification code (10 chars). */
    verificationCode?: string;
    actionButton?: React.ReactNode;
    className?: string;
    onInfoClick?: () => void;
}

const CHAMPIONS_LEAGUE_PASS_THEME = {
    primary: "rgba(250, 204, 21, 0.6)", // yellow-400
    secondary: "rgba(202, 138, 4, 0.8)", // yellow-600
    glow: "shadow-[0_0_50px_-10px_rgba(250,204,21,0.6)]",
    text: "text-yellow-200 drop-shadow-[0_0_12px_rgba(250,204,21,1)]",
    gradient: "from-yellow-100 via-yellow-400 to-yellow-600",
    icon: <Crown className="size-8 text-yellow-300 drop-shadow-[0_0_10px_rgba(250,204,21,1)]" />,
};

const TIER_THEMES: Record<string, {
    primary: string;
    secondary: string;
    glow: string;
    text: string;
    gradient: string;
    icon: React.ReactNode;
}> = {
    ELITE: {
        // Elite uses the previous Advanced palette (purple) to avoid overlapping Champions gold.
        primary: "rgba(168, 85, 247, 0.4)", // purple-500
        secondary: "rgba(107, 33, 168, 0.6)", // purple-800
        glow: "shadow-[0_0_40px_-10px_rgba(168,85,247,0.5)]",
        text: "text-purple-300 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]",
        gradient: "from-purple-300 via-fuchsia-500 to-purple-800",
        icon: <Trophy className="size-8 text-purple-300 drop-shadow-[0_0_8px_rgba(168,85,247,1)]" />,
    },
    ADVANCED: {
        // Advanced uses the previous Intermediate palette (cyan).
        primary: "rgba(6, 182, 212, 0.4)", // cyan-500
        secondary: "rgba(21, 94, 117, 0.6)", // cyan-800
        glow: "shadow-[0_0_40px_-10px_rgba(6,182,212,0.5)]",
        text: "text-cyan-300 drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]",
        gradient: "from-cyan-300 via-sky-500 to-cyan-800",
        icon: <Star className="size-8 text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,1)]" />,
    },
    INTERMEDIATE: {
        // Intermediate uses the previous Beginner palette (emerald).
        primary: "rgba(16, 185, 129, 0.4)", // emerald-500
        secondary: "rgba(4, 120, 87, 0.6)", // emerald-800
        glow: "shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)]",
        text: "text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]",
        gradient: "from-emerald-300 via-green-500 to-emerald-800",
        icon: <ShieldCheck className="size-8 text-emerald-300 drop-shadow-[0_0_8px_rgba(16,185,129,1)]" />,
    },
};

const DEFAULT_THEME = {
    primary: "rgba(156, 163, 175, 0.4)",
    secondary: "rgba(55, 65, 81, 0.6)",
    glow: "shadow-[0_0_40px_-10px_rgba(156,163,175,0.5)]",
    text: "text-gray-300",
    gradient: "from-gray-300 via-gray-500 to-gray-800",
    icon: <Ticket className="size-8 text-gray-300" />,
};

// Rich SVG Background Patterns for divisions
const DIVISION_PATTERNS: Record<string, string> = {
    LEAGUE: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M40 0l10 30h30l-25 20 10 30-25-20-25 20 10-30-25-20h30z' fill='rgba(255,255,255,0.04)' fill-rule='evenodd'/%3E%3C/svg%3E")`,
    PREMIER: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='rgba(255,255,255,0.03)' fill-rule='evenodd'/%3E%3C/svg%3E")`,
    CONFERENCE: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0V0zm20 20h20v20H20V20zM0 20h20v20H0V20z' fill='rgba(255,255,255,0.02)' fill-rule='evenodd'/%3E%3C/svg%3E")`,
    REGIONAL: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='2' fill='rgba(255,255,255,0.04)'/%3E%3C/svg%3E")`,
    ACADEMY: `url("data:image/svg+xml,%3Csvg width='30' height='30' viewBox='0 0 30 30' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 30L30 0h-5L0 25v5zm30 0v-5L5 0H0l30 30z' fill='rgba(255,255,255,0.03)' fill-rule='evenodd'/%3E%3C/svg%3E")`,
};

// Static noise texture for realism
const NOISE_TEXTURE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.15'/%3E%3C/svg%3E")`;

export function PromotionalCardVIP({
    skillTier,
    tierType,
    valueCoins,
    currency,
    status,
    label,
    verificationCode,
    actionButton,
    className,
    onInfoClick,
}: PromotionalCardVIPProps) {
    const isChampionsLeaguePass = tierType.toUpperCase() === "LEAGUE";
    const theme = isChampionsLeaguePass
        ? CHAMPIONS_LEAGUE_PASS_THEME
        : TIER_THEMES[skillTier.toUpperCase()] || DEFAULT_THEME;
    const pattern = DIVISION_PATTERNS[tierType.toUpperCase()] || DIVISION_PATTERNS.ACADEMY;
    const isConsumed = status === "CONSUMED";

    // 3D Tilt Effect State
    const cardRef = useRef<HTMLDivElement>(null);
    const [tiltStyle, setTiltStyle] = useState({});
    const [glareStyle, setGlareStyle] = useState({});

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (isConsumed || !cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = ((y - centerY) / centerY) * -10; // Max 10deg
        const rotateY = ((x - centerX) / centerX) * 10;  // Max 10deg

        setTiltStyle({
            transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`,
            transition: 'transform 0.1s ease-out'
        });

        // Dynamic glare that follows the cursor
        setGlareStyle({
            background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 60%)`,
        });
    };

    const handleMouseLeave = () => {
        if (isConsumed) return;
        setTiltStyle({
            transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
            transition: 'transform 0.5s ease-out'
        });
        setGlareStyle({ background: 'none' });
    };

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={cn(
                // Fixed height for grid alignment; inner flex keeps the bottom strip fully visible.
                "relative flex h-[428px] min-h-[428px] w-full flex-col overflow-hidden rounded-[2rem] text-white select-none",
                "bg-zinc-950", // Deep black base
                !isConsumed && theme.glow,
                isConsumed && "opacity-50 grayscale-[0.8]",
                className
            )}
            style={{
                ...tiltStyle,
                transformStyle: "preserve-3d",
                boxShadow: isConsumed ? 'none' : `0 20px 40px -10px ${theme.primary}, inset 0 0 0 1px rgba(255,255,255,0.1)`,
            }}
        >
            {onInfoClick && !actionButton && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onInfoClick();
                    }}
                    className="absolute right-3 top-1/2 z-30 -translate-y-1/2 flex size-10 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-white/80 shadow-lg backdrop-blur-md transition-colors hover:bg-black/60 hover:text-white"
                    aria-label="Pass details"
                >
                    <Info className="size-4" />
                </button>
            )}
            {/* Background Textures & Patterns */}
            <div className="absolute inset-0 rounded-[2rem] overflow-hidden pointer-events-none">
                {/* 1. Base Tier Gradient */}
                <div 
                    className="absolute inset-0 opacity-40 mix-blend-screen"
                    style={{ background: `radial-gradient(ellipse at top left, ${theme.primary} 0%, transparent 70%), radial-gradient(ellipse at bottom right, ${theme.secondary} 0%, transparent 70%)` }}
                />
                
                {/* 2. Division Specific SVG Pattern */}
                <div 
                    className="absolute inset-0 opacity-50 mix-blend-overlay"
                    style={{ backgroundImage: pattern, backgroundSize: '120px' }}
                />

                {/* 3. Physical Noise Texture */}
                <div 
                    className="absolute inset-0 mix-blend-overlay opacity-60"
                    style={{ backgroundImage: NOISE_TEXTURE }}
                />

                {/* 4. Interactive Glare */}
                <div 
                    className="absolute inset-0 pointer-events-none mix-blend-screen transition-opacity duration-300"
                    style={glareStyle}
                />

                {/* 5. Holographic Foil Sweep (animated horizontally via CSS) */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent w-[200%] animate-pulse-slow translate-x-[-50%] skew-x-[-30deg]" />
            </div>

            <div
                className="relative z-10 flex min-h-0 flex-1 flex-col"
                style={{ transform: "translateZ(30px)" }}
            >
                {/* Inner Content - Top Section (The Pass); may shrink so bottom never clips */}
                <div className="flex min-h-0 flex-1 flex-col justify-between overflow-hidden px-4 sm:px-5 pb-2 pt-4 sm:pt-5">
                    {/* Top header */}
                    <div className="flex shrink-0 justify-between items-start gap-2">
                        <div className="flex flex-col gap-1 min-w-0">
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <span className="shrink-0 scale-75 sm:scale-100 origin-left">{theme.icon}</span>
                                <div className="min-w-0">
                                    <h3 className={cn("text-[8px] sm:text-[10px] font-black uppercase tracking-[0.3em]", theme.text)}>
                                        Official Pass
                                    </h3>
                                    <p className="text-[8px] sm:text-[10px] text-white/40 tracking-widest font-semibold">
                                        oneVoneStudios
                                    </p>
                                </div>
                            </div>
                        </div>
                        {/* Status Badge */}
                        <div className={cn(
                            "shrink-0 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-black uppercase tracking-widest backdrop-blur-md border shadow-lg flex items-center gap-1.5 max-w-[min(100%,9rem)]",
                            status === "OWNED" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/10" :
                            status === "LISTED" ? "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-blue-500/10" :
                            status === "RESERVED" ? "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-amber-500/10" :
                            "bg-zinc-800/50 text-zinc-400 border-zinc-700 shadow-none"
                        )}>
                            <div className={cn("size-1 sm:size-1.5 shrink-0 rounded-full animate-pulse", 
                                status === "OWNED" ? "bg-emerald-400" :
                                status === "LISTED" ? "bg-blue-400" :
                                status === "RESERVED" ? "bg-amber-400" : "bg-zinc-500"
                            )} />
                            <span className="truncate">{status}</span>
                        </div>
                    </div>

                    {/* Main Titles */}
                    <div className="mt-3 min-h-0">
                        <h2 className="text-[8px] sm:text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-1">
                            Access Level
                        </h2>
                        <div className="flex flex-col gap-0.5">
                            <span className={cn(
                                "text-lg sm:text-xl md:text-2xl font-black font-heading tracking-tighter uppercase leading-tight bg-clip-text text-transparent bg-gradient-to-br",
                                theme.gradient
                            )}>
                                {isChampionsLeaguePass ? "Champions" : skillTier}
                            </span>
                            <span className="text-lg sm:text-xl md:text-2xl font-bold font-heading tracking-tight text-white drop-shadow-md">
                                {isChampionsLeaguePass ? "LEAGUE PASS" : tierType}
                            </span>
                        </div>
                        {label && (
                            <div className="mt-2 inline-flex max-w-full items-start gap-2 rounded-lg border border-white/5 bg-black/40 px-2 sm:px-2.5 py-1 sm:py-1.5 backdrop-blur-md">
                                <Fingerprint className="size-3 shrink-0 text-white/50 mt-0.5 hidden sm:block" />
                                <span className="line-clamp-2 break-all text-[9px] sm:text-[11px] font-mono leading-snug tracking-wider text-white/70">
                                    {label}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Middle Perforation / Cutout Illusion */}
                <div className="relative z-10 flex w-full shrink-0 items-center px-0 py-1">
                    <div className="h-8 w-4 rounded-r-full border-y border-r border-white/10 bg-muted/10 shadow-inner" />
                    <div className="h-[2px] flex-1 bg-[linear-gradient(to_right,rgba(255,255,255,0.2)_50%,transparent_50%)] bg-[length:12px_2px]" />
                    <div className="h-8 w-4 rounded-l-full border-y border-l border-white/10 bg-muted/10 shadow-inner" />
                </div>

                {/* Bottom Section (Value / Barcode / Actions) — always fully visible */}
                <div
                    className="relative z-10 flex shrink-0 flex-col gap-2 sm:gap-3 rounded-b-[2rem] bg-gradient-to-b from-transparent to-black/40 px-4 sm:px-5 pb-4 sm:pb-5 pt-1"
                    style={{ transform: "translateZ(20px)" }}
                >
                    <div className="flex w-full items-end justify-between gap-2">
                        <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Face Value</span>
                            <div className="flex items-start gap-1 text-2xl sm:text-3xl font-black font-heading tracking-tighter text-white">
                                <span className={cn("mt-0.5 sm:mt-1 text-sm sm:text-lg", theme.text)}>$</span>
                                <span>{valueCoins.toLocaleString()} coins</span>
                                <span className="mb-0.5 sm:mb-1 ml-1 mt-auto text-[10px] sm:text-xs font-bold uppercase tracking-widest text-white/30">{currency}</span>
                            </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1 opacity-50 mix-blend-screen">
                            <QrCode className="size-6 sm:size-9 text-white md:size-10" />
                            <span className="text-[6px] sm:text-[8px] font-mono tracking-widest text-white/70">
                                {(verificationCode ?? btoa(skillTier + tierType).substring(0, 10)).toUpperCase()}
                            </span>
                        </div>
                    </div>

                    {actionButton && (
                        <div
                            className="flex w-full shrink-0 items-stretch gap-2"
                            style={{ transform: "translateZ(40px)" }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className={cn("min-w-0", onInfoClick && "flex-1")}>{actionButton}</div>
                            {onInfoClick && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onInfoClick();
                                    }}
                                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white/85 shadow-md backdrop-blur-md transition-all hover:bg-white/20 hover:text-white active:scale-[0.98]"
                                    aria-label="Pass details"
                                >
                                    <Info className="size-4" />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
            
            {/* Edge highlights */}
            <div className="absolute inset-0 rounded-[2rem] border-2 border-white/5 pointer-events-none mix-blend-overlay" />
            <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent mix-blend-overlay pointer-events-none" />
        </div>
    );
}
