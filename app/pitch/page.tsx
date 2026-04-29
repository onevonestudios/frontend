"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    BarChart3,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Flame,
    Globe2,
    Landmark,
    Layers3,
    Maximize,
    Play,
    Radio,
    ShieldCheck,
    Sparkles,
    Target,
    Trophy,
    Users,
    Wallet,
} from "lucide-react";
import { Logo } from "@/components/brand";

type SlideProps = {
    children: React.ReactNode;
    direction: number;
    isActive: boolean;
    disableAnimation?: boolean;
};

const totalSlides = 13;

const Slide = ({ children, isActive, direction, disableAnimation = false }: SlideProps) => {
    if (!isActive) return null;

    const animationClass = disableAnimation
        ? ""
        : direction >= 0
          ? "animate-in fade-in slide-in-from-right-16"
          : "animate-in fade-in slide-in-from-left-16";

    return (
        <div
            className={`absolute inset-0 h-full w-full overflow-y-auto overflow-x-hidden px-4 pb-28 pt-[calc(4.75rem+env(safe-area-inset-top,0px))] sm:px-6 md:px-12 md:pb-32 md:pt-28 lg:px-20 ${
                disableAnimation ? "" : "transition-all duration-700 ease-out"
            } ${animationClass}`}
        >
            <div className="mx-auto flex min-h-full w-full max-w-7xl flex-col justify-center py-6">
                {children}
            </div>
        </div>
    );
};

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
    <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-primary sm:px-4 sm:text-xs">
        {children}
    </div>
);

const BigTitle = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
    <h2 className={`font-heading text-2xl font-black uppercase leading-[0.92] tracking-tighter sm:text-4xl md:text-6xl ${className}`}>
        {children}
    </h2>
);

const Bullet = ({ children }: { children: React.ReactNode }) => (
    <li className="flex gap-3 text-sm font-semibold leading-snug text-slate-200 sm:text-base md:text-lg">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
        <span>{children}</span>
    </li>
);

const PitchField = () => (
    <div className="relative mx-auto aspect-[16/10] w-full max-w-xl overflow-hidden rounded-[2rem] border border-primary/30 bg-[radial-gradient(circle_at_center,rgba(41,255,129,0.18),transparent_42%),linear-gradient(90deg,rgba(255,255,255,0.05)_50%,transparent_50%)] bg-[length:100%_100%,80px_100%] shadow-2xl shadow-primary/10">
        <div className="absolute inset-6 rounded-[1.5rem] border-2 border-white/35" />
        <div className="absolute left-1/2 top-6 h-[calc(100%-3rem)] w-px -translate-x-1/2 bg-white/35" />
        <div className="absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/35" />
        <div className="absolute left-6 top-1/2 h-28 w-16 -translate-y-1/2 rounded-r-2xl border-y-2 border-r-2 border-white/35" />
        <div className="absolute right-6 top-1/2 h-28 w-16 -translate-y-1/2 rounded-l-2xl border-y-2 border-l-2 border-white/35" />
        <div className="absolute left-[18%] top-[22%] rounded-full bg-black/70 px-3 py-2 text-xs font-black uppercase tracking-widest text-primary">
            Fan passion
        </div>
        <div className="absolute right-[14%] top-[18%] rounded-full bg-primary px-3 py-2 text-xs font-black uppercase tracking-widest text-black">
            Paid upside
        </div>
        <div className="absolute bottom-[18%] left-1/2 -translate-x-1/2 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center backdrop-blur">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-white/60">The new loop</p>
            <p className="text-lg font-black text-white">Play. Compete. Earn.</p>
        </div>
    </div>
);

const LeaguePyramid = () => {
    const tiers = [
        { label: "Elite", width: "w-2/5", tone: "bg-primary text-black" },
        { label: "Advanced", width: "w-3/5", tone: "bg-primary/80 text-black" },
        { label: "Intermediate", width: "w-4/5", tone: "bg-white/15 text-white" },
        { label: "Open Entry", width: "w-full", tone: "bg-white/8 text-white/80" },
    ];

    return (
        <div className="flex w-full max-w-xl flex-col items-center gap-2">
            {tiers.map((tier) => (
                <div
                    key={tier.label}
                    className={`${tier.width} ${tier.tone} rounded-2xl border border-white/10 px-5 py-4 text-center font-heading text-sm font-black uppercase tracking-widest shadow-lg`}
                >
                    {tier.label}
                </div>
            ))}
            <div className="mt-4 grid w-full grid-cols-3 gap-3 text-center text-xs font-black uppercase tracking-widest text-white/60">
                <span>Top 3 promote</span>
                <span>Tables reset</span>
                <span>Bottom 3 drop</span>
            </div>
        </div>
    );
};

const StreamGateGraphic = () => (
    <div className="grid w-full gap-3 rounded-[2rem] border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:p-6">
        <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-5">
            <Radio className="mb-4 size-8 text-red-300" />
            <p className="font-heading text-xl font-black uppercase">No proof</p>
            <p className="mt-2 text-sm font-medium text-slate-400">Screenshots after the fact are easy to dispute.</p>
        </div>
        <ArrowRight className="mx-auto size-8 text-primary" />
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-5">
            <ShieldCheck className="mb-4 size-8 text-primary" />
            <p className="font-heading text-xl font-black uppercase">Kickoff gate</p>
            <p className="mt-2 text-sm font-medium text-slate-300">Twitch/YouTube live + match code before play starts.</p>
        </div>
    </div>
);

const PitchDeck = () => {
    const initialSlide = (() => {
        if (typeof window === "undefined") return 0;
        const raw = new URLSearchParams(window.location.search).get("slide");
        const parsed = raw ? parseInt(raw, 10) : 0;
        return Number.isFinite(parsed) && parsed >= 0 && parsed < totalSlides ? parsed : 0;
    })();
    const [currentSlide, setCurrentSlide] = useState(initialSlide);
    const [direction, setDirection] = useState(1);
    const [isPrintMode] = useState(() => (typeof window === "undefined" ? false : new URLSearchParams(window.location.search).get("print") === "1"));
    const isLightMode = [1, 3, 6, 8, 11].includes(currentSlide);

    const nextSlide = () => {
        setCurrentSlide((prev) => {
            if (prev >= totalSlides - 1) return prev;
            setDirection(1);
            return prev + 1;
        });
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => {
            if (prev <= 0) return prev;
            setDirection(-1);
            return prev - 1;
        });
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "ArrowRight" || event.key === " " || event.key === "Enter") nextSlide();
            if (event.key === "ArrowLeft" || event.key === "Backspace") prevSlide();
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <div
            className={`fixed inset-0 overflow-hidden font-sans selection:bg-primary selection:text-black transition-colors duration-700 ${
                isPrintMode
                    ? "pitch-print-mode bg-[#07090d] text-white"
                    : isLightMode
                      ? "pitch-deck-light bg-[#f4efe4] text-slate-950"
                      : "bg-[#07090d] text-white"
            }`}
        >
            <style jsx global>{`
                .pitch-deck-light [class*="text-white"],
                .pitch-deck-light .text-slate-200,
                .pitch-deck-light .text-slate-300 {
                    color: #0f172a !important;
                }

                .pitch-deck-light .text-slate-400,
                .pitch-deck-light [class*="text-white/"] {
                    color: #475569 !important;
                }

                .pitch-deck-light [class*="bg-white/"] {
                    background-color: rgba(15, 23, 42, 0.06) !important;
                }

                .pitch-deck-light [class*="bg-black/"] {
                    background-color: rgba(255, 255, 255, 0.74) !important;
                }

                .pitch-deck-light [class*="border-white/"] {
                    border-color: rgba(15, 23, 42, 0.12) !important;
                }

                .pitch-deck-light [class*="from-white"] {
                    --tw-gradient-from: rgba(15, 23, 42, 0.08) var(--tw-gradient-from-position);
                    --tw-gradient-to: rgba(15, 23, 42, 0) var(--tw-gradient-to-position);
                    --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
                }

                .pitch-deck-light .pitch-footer {
                    background: linear-gradient(to top, rgba(244, 239, 228, 1), rgba(244, 239, 228, 0.92), transparent) !important;
                }

                .pitch-deck-light .pitch-progress-dot {
                    background-color: rgba(15, 23, 42, 0.2);
                }

                .pitch-deck-light .pitch-light-surface {
                    box-shadow: 0 28px 80px rgba(15, 23, 42, 0.12);
                }

                .pitch-print-mode * {
                    animation: none !important;
                    transition: none !important;
                }
            `}</style>
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                    className={`absolute right-[-15%] top-[-20%] size-[38rem] rounded-full blur-[140px] transition-colors duration-700 ${
                        isLightMode ? "bg-primary/20" : "bg-primary/15"
                    }`}
                />
                <div
                    className={`absolute bottom-[-20%] left-[-10%] size-[34rem] rounded-full blur-[120px] transition-colors duration-700 ${
                        isLightMode ? "bg-amber-400/20" : "bg-emerald-500/10"
                    }`}
                />
                <div
                    className={`absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] transition-opacity duration-700 ${
                        isLightMode ? "opacity-0" : "opacity-25"
                    }`}
                />
                <div
                    className={`absolute inset-x-0 bottom-0 h-1/2 transition-colors duration-700 ${
                        isLightMode ? "bg-gradient-to-t from-[#f4efe4] via-[#f4efe4]/55 to-transparent" : "bg-gradient-to-t from-black via-black/60 to-transparent"
                    }`}
                />
            </div>

            <div className={`${isPrintMode ? "hidden" : "absolute"} left-0 top-0 z-50 flex w-full items-center justify-between gap-4 px-4 pb-2 pt-[max(0.6rem,env(safe-area-inset-top,0px))] sm:px-6 md:p-8`}>
                <Link href="/" className="opacity-95 transition-opacity hover:opacity-100">
                    <Logo size="md" />
                </Link>
                <div className="flex items-center gap-4">
                    <div className="hidden max-w-[42rem] flex-wrap justify-end gap-1 md:flex">
                        {Array.from({ length: totalSlides }).map((_, index) => (
                            <button
                                type="button"
                                key={index}
                                aria-label={`Go to slide ${index + 1}`}
                                onClick={() => {
                                    setDirection(index > currentSlide ? 1 : -1);
                                    setCurrentSlide(index);
                                }}
                                className={`pitch-progress-dot h-1 rounded-full transition-all duration-300 ${
                                    index === currentSlide ? "w-8 bg-primary" : "w-2 bg-white/20 hover:bg-white/40"
                                }`}
                            />
                        ))}
                    </div>
                    <button type="button" className="rounded-full p-2 transition-colors hover:bg-white/10" aria-label="Presentation view">
                        <Maximize className="size-5 text-white/60" />
                    </button>
                </div>
            </div>

            <main className="relative h-full w-full">
                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 0} direction={direction}>
                    <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                        <div className="space-y-6 py-8">
                            {/* <Eyebrow>Investor deck · EA SPORTS FC</Eyebrow> */}
                            <div className="space-y-4">
                                <h1 className="font-heading text-5xl font-black leading-[0.88] tracking-tighter sm:text-7xl md:text-8xl">
                                    Play. Compete. <span className="text-primary">Earn.</span>
                                </h1>
                                <p className="max-w-3xl text-xl font-bold leading-tight text-white/90 sm:text-xl md:text-3xl">
                                    oneVoneStudios brings the football league system into gaming. Turning football passion into structured, streamed, reward-driven competition.
                                </p>
                                <p className="max-w-2xl text-sm font-medium leading-relaxed text-slate-400 sm:text-lg">
                                    Competitive infrastructure for casual gamers, starting with EA SPORTS FC and fast-growing football markets.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-3 text-xs font-black uppercase tracking-widest text-white/70">
                                {/* <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">1v1 leagues</span>
                                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">Promotion / relegation</span>
                                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">Live proof</span>
                                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">Real rewards</span> */}
                            </div>
                            <button
                                type="button"
                                onClick={nextSlide}
                                className="group inline-flex items-center gap-3 rounded-2xl bg-white px-7 py-4 text-sm font-black uppercase tracking-widest text-black transition-all hover:bg-primary"
                            >
                                Begin pitch
                                <ChevronRight className="size-5 transition-transform group-hover:translate-x-1" />
                            </button>
                        </div>
                        <PitchField />
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 1} direction={direction}>
                    <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
                        <div className="space-y-5 rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 sm:p-8">
                            <p className="text-xl font-bold leading-relaxed text-white sm:text-2xl">
                                “Football has always been driven by passion. What if the passion that makes millions scream at screens on matchday could finally pay them back?”
                            </p>
                            <div className="h-px bg-white/10" />
                            <p className="text-sm font-medium leading-relaxed text-slate-400 sm:text-base">
                                Fans already celebrate promotions and mourn relegations like their own lives are on the line. Gamers bring that same emotion to FC, but the digital competition layer still treats them like casuals.
                            </p>
                        </div>
                        <div className="space-y-6">
                            <Eyebrow>Founder insight</Eyebrow>
                            <BigTitle>
                                Football culture, reimagined for  <span className="text-primary italic">gamers.</span>
                            </BigTitle>
                            <ul className="space-y-4">
                                <Bullet>Players grind EA SPORTS FC daily with the same passion fans bring to real football.</Bullet>
                                <Bullet>Ranked gives wins and losses, but not a season, a table, a story, or a payout.</Bullet>
                                <Bullet>oneVoneStudios makes the player the club: climb, survive, stream, and earn.</Bullet>
                            </ul>
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 2} direction={direction}>
                    <div className="space-y-10">
                        <div className="max-w-4xl space-y-5">
                            <Eyebrow>Problem</Eyebrow>
                            <BigTitle>
                                Millions compete. The system around them is still <span className="text-red-400 italic">amateur.</span>
                            </BigTitle>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                            {[
                                { icon: Layers3, title: "No real structure", body: "Competition lives in ranked queues, Discord groups, and manual spreadsheets." },
                                { icon: BarChart3, title: "No true progression", body: "Players chase numbers, but rarely get leagues, promotions, relegations, or status." },
                                { icon: ShieldCheck, title: "No trusted rewards", body: "Paid play needs verification, dispute rails, and live proof before it can scale." },
                            ].map((item) => (
                                <div key={item.title} className="rounded-[2rem] border border-white/10 bg-gradient-to-b from-white/10 to-white/[0.03] p-6">
                                    <item.icon className="mb-6 size-10 text-red-300" />
                                    <h3 className="font-heading text-2xl font-black uppercase">{item.title}</h3>
                                    <p className="mt-3 text-sm font-medium leading-relaxed text-slate-400 sm:text-base">{item.body}</p>
                                </div>
                            ))}
                        </div>
                        <div className="rounded-[2rem] border border-primary/25 bg-primary/10 p-6 text-center">
                            <p className="text-lg font-black uppercase tracking-tight text-white sm:text-2xl">
                                The gap: football passion has no native competitive infrastructure in gaming.
                            </p>
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 3} direction={direction}>
                    <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.95fr]">
                        <div className="space-y-6">
                            <Eyebrow>Solution</Eyebrow>
                            <BigTitle>
                                We bring the football league system into <span className="text-primary italic">gaming.</span>
                            </BigTitle>
                            <ul className="space-y-4">
                                <Bullet>Structured 1v1 leagues with tables, fixtures, and 3 points for a win.</Bullet>
                                <Bullet>Promotion and relegation create drama every season: climb the table or fight to stay up.</Bullet>
                                <Bullet>Real rewards, live streaming, and verification turn gameplay into a trusted spectacle.</Bullet>
                            </ul>
                        </div>
                        <LeaguePyramid />
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 4} direction={direction}>
                    <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
                        <div className="order-2 rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 lg:order-1">
                            <div className="grid gap-3">
                                {[
                                    ["01", "Verify", "Skill proof places each player in the right competitive tier."],
                                    ["02", "Register", "Players enter eligible leagues; fixtures and deadlines are generated."],
                                    ["03", "Stream", "Twitch/YouTube activation and live detection unlock kickoff."],
                                    ["04", "Compete", "Results are submitted, confirmed, or routed into disputes."],
                                    ["05", "Earn", "Top performers win rewards, promotion, and future qualification paths."],
                                ].map(([step, title, body]) => (
                                    <div key={step} className="grid grid-cols-[auto_1fr] gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
                                        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-sm font-black text-black">{step}</div>
                                        <div>
                                            <p className="font-heading text-lg font-black uppercase">{title}</p>
                                            <p className="text-sm font-medium text-slate-400">{body}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="order-1 space-y-6 lg:order-2">
                            <Eyebrow>Product loop</Eyebrow>
                            <BigTitle>
                                Play. Compete. Earn. <span className="text-primary italic">Repeat.</span>
                            </BigTitle>
                            <p className="text-lg font-medium leading-relaxed text-slate-300">
                                The product is built around season retention, not one-off hype. Every match moves a table. Every table creates consequence.
                            </p>
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 5} direction={direction}>
                    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
                        <div className="space-y-6">
                            <Eyebrow>Trust layer</Eyebrow>
                            <BigTitle>
                                Cash rewards only work when match truth is <span className="text-primary italic">visible.</span>
                            </BigTitle>
                            <ul className="space-y-4">
                                <Bullet>Every match streams live to Twitch or YouTube for community visibility.</Bullet>
                                <Bullet>A match-bound verification code ties the broadcast to the actual fixture.</Bullet>
                                <Bullet>Result confirmation, disputes, and admin override keep the table credible.</Bullet>
                            </ul>
                        </div>
                        <StreamGateGraphic />
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 6} direction={direction}>
                    <div className="space-y-10">
                        <div className="max-w-4xl space-y-5">
                            <Eyebrow>Market opportunity</Eyebrow>
                            <BigTitle>
                                Global football culture. Local competitive hunger. <span className="text-primary italic">No default platform.</span>
                            </BigTitle>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                            {[
                                { stat: "Global", label: "EA SPORTS FC audience", copy: "A recurring annual football-gaming habit across console and PC." },
                                { stat: "High intent", label: "Competitive casuals", copy: "Players already grind for pride, rank, identity, and status." },
                                { stat: "Africa first", label: "Wedge market", copy: "Fast-growing football culture with thin organized gaming infrastructure." },
                            ].map((item) => (
                                <div key={item.label} className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                                    <p className="font-heading text-4xl font-black text-primary">{item.stat}</p>
                                    <p className="mt-3 text-sm font-black uppercase tracking-widest text-white">{item.label}</p>
                                    <p className="mt-4 text-sm font-medium leading-relaxed text-slate-400">{item.copy}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 7} direction={direction}>
                    <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
                        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                            <div className="space-y-4">
                                {[
                                    { icon: CircleDollarSign, title: "Paid leagues", desc: "Entry fees and rewards once trust loops are proven." },
                                    { icon: Wallet, title: "Wallet flows", desc: "Deposits, payouts, and audit-ready transaction rails." },
                                    { icon: Sparkles, title: "Marketplace", desc: "Performance-minted access cards create liquidity without pay-to-win discounts." },
                                    { icon: Landmark, title: "Sponsorship", desc: "Brands sponsor seasons, elite competitions, and streamed moments." },
                                ].map((item) => (
                                    <div key={item.title} className="flex gap-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                                        <item.icon className="size-7 shrink-0 text-primary" />
                                        <div>
                                            <p className="font-heading text-lg font-black uppercase">{item.title}</p>
                                            <p className="text-sm font-medium text-slate-400">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-6">
                            <Eyebrow>Business model</Eyebrow>
                            <BigTitle>
                                Monetize the rails, not the <span className="text-primary italic">shortcut.</span>
                            </BigTitle>
                            <p className="text-lg font-medium leading-relaxed text-slate-300">
                                Players earn through performance. The platform earns through competition entry, trusted settlement, marketplace fees, and sponsor-backed spectacle.
                            </p>
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 8} direction={direction}>
                    <div className="space-y-10">
                        <div className="max-w-4xl space-y-5">
                            <Eyebrow>Traction / roadmap</Eyebrow>
                            <BigTitle>
                                Built for pilot density before broad <span className="text-primary italic">scale.</span>
                            </BigTitle>
                        </div>
                        <div className="grid gap-4 md:grid-cols-4">
                            {[
                                ["Now", "Pilot applications", "Recruit serious FC players and validate the first community loop."],
                                ["MVP", "4 x 20 leagues", "Launch structured seasons with standings, fixtures, and verification."],
                                ["Next", "Stream trust layer", "Kickoff gate, live proof, and dispute workflows."],
                                ["Scale", "Paid regions", "Sponsor-backed seasons, rewards, and partner distribution."],
                            ].map(([phase, title, body]) => (
                                <div key={phase} className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                                    <p className="text-xs font-black uppercase tracking-[0.24em] text-primary">{phase}</p>
                                    <p className="mt-4 font-heading text-2xl font-black uppercase">{title}</p>
                                    <p className="mt-3 text-sm font-medium leading-relaxed text-slate-400">{body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 9} direction={direction}>
                    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
                        <div className="space-y-6">
                            <Eyebrow>Competition</Eyebrow>
                            <BigTitle>
                                Brackets are events. We run the <span className="text-primary italic">season.</span>
                            </BigTitle>
                            <ul className="space-y-4">
                                <Bullet>Ranked modes create matches, not owned leagues or operator economics.</Bullet>
                                <Bullet>Discord communities are passionate, but fragile and manual.</Bullet>
                                <Bullet>Generic tournament tools are not built around FC culture, promotion/relegation, or stream-bound proof.</Bullet>
                            </ul>
                        </div>
                        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                            <div className="grid grid-cols-[1fr_1fr_1fr] gap-2 text-center text-[10px] font-black uppercase tracking-widest text-white/50">
                                <span />
                                <span>Season depth</span>
                                <span>Trust rails</span>
                            </div>
                            {[
                                ["Ranked", "Low", "Low"],
                                ["Discord", "Medium", "Low"],
                                ["Generic SaaS", "Medium", "Medium"],
                                ["oneVoneStudios", "High", "High"],
                            ].map(([name, depth, trust]) => (
                                <div
                                    key={name}
                                    className={`mt-2 grid grid-cols-[1fr_1fr_1fr] items-center gap-2 rounded-2xl border p-4 text-sm font-bold ${
                                        name === "oneVoneStudios" ? "border-primary/30 bg-primary/10 text-white" : "border-white/10 bg-black/25 text-slate-300"
                                    }`}
                                >
                                    <span>{name}</span>
                                    <span className="text-center">{depth}</span>
                                    <span className="text-center">{trust}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 10} direction={direction}>
                    <div className="space-y-10">
                        <div className="max-w-5xl space-y-5">
                            <Eyebrow>Competitive advantage</Eyebrow>
                            <BigTitle>
                                The moat is consequence: <span className="text-primary italic">season + stream + scarcity.</span>
                            </BigTitle>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                            {[
                                { icon: Trophy, title: "Season narrative", body: "Promotion, relegation, survival, qualification, and table identity." },
                                { icon: ShieldCheck, title: "Integrity workflow", body: "Live proof, match code binding, confirmations, and disputes in one flow." },
                                { icon: Flame, title: "Earned economy", body: "Rewards and access are tied to performance, not shortcuts." },
                            ].map((item) => (
                                <div key={item.title} className="rounded-[2rem] border border-white/10 bg-gradient-to-b from-white/10 to-white/[0.03] p-6">
                                    <item.icon className="mb-6 size-10 text-primary" />
                                    <h3 className="font-heading text-2xl font-black uppercase">{item.title}</h3>
                                    <p className="mt-3 text-sm font-medium leading-relaxed text-slate-400 sm:text-base">{item.body}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 11} direction={direction}>
                    <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
                        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                            <div className="space-y-4">
                                {[
                                    { icon: Users, title: "Founder-led story", desc: "Football passion deserves structure and upside." },
                                    { icon: Target, title: "Regional cohorts", desc: "Start concentrated, prove repeat seasons, expand market by market." },
                                    { icon: Play, title: "Creator distribution", desc: "Every streamed match becomes acquisition and proof." },
                                    { icon: Globe2, title: "Global rails", desc: "Same product loop across Lagos, London, and beyond." },
                                ].map((item) => (
                                    <div key={item.title} className="flex gap-4 rounded-2xl border border-white/10 bg-black/25 p-4">
                                        <item.icon className="size-7 shrink-0 text-primary" />
                                        <div>
                                            <p className="font-heading text-lg font-black uppercase">{item.title}</p>
                                            <p className="text-sm font-medium text-slate-400">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-6">
                            <Eyebrow>Go-to-market</Eyebrow>
                            <BigTitle>
                                Turn community emotion into a repeatable <span className="text-primary italic">league engine.</span>
                            </BigTitle>
                            <p className="text-lg font-medium leading-relaxed text-slate-300">
                                We lead with the story players already feel: ranked is not enough. Then we concentrate cohorts until league density, streaming, and payouts reinforce each other.
                            </p>
                        </div>
                    </div>
                </Slide>

                <Slide disableAnimation={isPrintMode} isActive={currentSlide === 12} direction={direction}>
                    <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
                        <div className="space-y-6">
                            <Eyebrow>Vision / Ask</Eyebrow>
                            <BigTitle>
                                This is football culture, reimagined for <span className="text-primary italic">gamers.</span>
                            </BigTitle>
                            <ul className="space-y-4">
                                <Bullet>Build the default home for organized FC: one account, one credibility graph, one league path.</Bullet>
                                <Bullet>Raise seed capital to scale trust, payments, league operations, and regional acquisition.</Bullet>
                                <Bullet>Partner with investors who understand global gaming communities and real-money competitive rails.</Bullet>
                            </ul>
                            <div className="rounded-[2rem] border border-primary/25 bg-primary/10 p-5">
                                <p className="font-heading text-2xl font-black uppercase text-primary">Play. Compete. Earn.</p>
                                <p className="mt-2 text-sm font-medium text-slate-300">
                                    The emotional engine is already there. oneVoneStudios is building the infrastructure to capture it.
                                </p>
                            </div>
                        </div>
                        <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6">
                            <p className="text-xs font-black uppercase tracking-[0.24em] text-white/50">Use of funds</p>
                            <div className="mt-6 space-y-4">
                                {[
                                    ["Product + engineering", "Core league, wallet, streaming, and verification workflows."],
                                    ["Trust + compliance", "Risk controls for paid competition and withdrawals."],
                                    ["Community + growth", "Pilot cohorts, creator distribution, and sponsored seasons."],
                                ].map(([title, body]) => (
                                    <div key={title} className="rounded-2xl border border-white/10 bg-black/25 p-4">
                                        <p className="font-heading text-lg font-black uppercase">{title}</p>
                                        <p className="mt-1 text-sm font-medium text-slate-400">{body}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Slide>
            </main>

            <div className={`${isPrintMode ? "hidden" : "pitch-footer absolute"} bottom-0 left-0 z-50 flex w-full items-center justify-between gap-4 bg-gradient-to-t from-[#07090d] via-[#07090d]/95 to-transparent px-4 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-5 sm:px-6 md:p-8 md:pt-12`}>
                <div className="min-w-0 truncate font-heading text-[10px] font-black uppercase tracking-widest text-white/45 sm:text-xs">
                    Slide {currentSlide + 1} <span className="mx-2">/</span> {totalSlides}
                </div>
                <div className="flex shrink-0 gap-2 sm:gap-4">
                    <button
                        type="button"
                        onClick={prevSlide}
                        disabled={currentSlide === 0}
                        className="group flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 transition-all hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-20 sm:size-14"
                        aria-label="Previous slide"
                    >
                        <ChevronLeft className="size-5 text-white transition-transform group-hover:-translate-x-1 sm:size-6" />
                    </button>
                    <button
                        type="button"
                        onClick={nextSlide}
                        disabled={currentSlide === totalSlides - 1}
                        className="group flex size-11 items-center justify-center rounded-2xl bg-primary shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 sm:size-14"
                        aria-label="Next slide"
                    >
                        <ChevronRight className="size-5 text-black transition-transform group-hover:translate-x-1 sm:size-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PitchDeck;
