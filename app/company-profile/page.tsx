"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand";
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Gamepad2,
  Shield,
  Globe,
  Users,
  Trophy,
  Wallet,
  Video,
  Calendar,
  ArrowUpRight,
  DollarSign,
  Layers,
} from "lucide-react";

const Slide = ({
  children,
  isActive,
  direction,
}: {
  children: React.ReactNode;
  isActive: boolean;
  direction: number;
}) => {
  if (!isActive) return null;

  return (
    <div
      className={`absolute inset-0 w-full h-full overflow-y-auto overflow-x-hidden pt-[calc(4.5rem+env(safe-area-inset-top,0px))] pb-28 sm:pb-32 md:pt-28 md:pb-32 px-4 sm:px-6 md:px-12 lg:px-20 transition-all duration-700 ease-out ${
        direction > 0
          ? "animate-in fade-in slide-in-from-right-20"
          : "animate-in fade-in slide-in-from-left-20"
      }`}
    >
      <div className="min-h-full flex flex-col items-center justify-center w-full max-w-full py-4 sm:py-6 md:py-0">
        {children}
      </div>
    </div>
  );
};

export default function CompanyProfilePage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  const totalSlides = 5;

  const nextSlide = () => {
    if (currentSlide < totalSlides - 1) {
      setDirection(1);
      setCurrentSlide((prev) => prev + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide((prev) => prev - 1);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") nextSlide();
      if (e.key === "ArrowLeft" || e.key === "Backspace") prevSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentSlide]);

  return (
    <div className="fixed inset-0 bg-[#0a0c10] text-white font-sans overflow-hidden overflow-x-hidden selection:bg-primary selection:text-white">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[100px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
      </div>

      <div className="absolute top-0 left-0 w-full z-50 flex justify-between items-center gap-2 sm:gap-4 px-4 pt-[max(0.5rem,env(safe-area-inset-top,0px))] pb-2 sm:px-6 sm:py-4 md:p-8">
        <Link href="/" className="shrink-0 min-w-0 opacity-95 hover:opacity-100 transition-opacity md:hidden">
          <Logo size="sm" />
        </Link>
        <Link href="/" className="shrink-0 min-w-0 opacity-95 hover:opacity-100 transition-opacity hidden md:block">
          <Logo size="md" />
        </Link>
        <div className="flex items-center gap-2 sm:gap-4 md:gap-6 min-w-0">
          <div className="hidden md:flex gap-1 flex-wrap justify-end max-w-[min(100%,20rem)]">
            {Array.from({ length: totalSlides }).map((_, i) => (
              <div
                key={i}
                className={`h-1 transition-all duration-300 rounded-full ${
                  i === currentSlide ? "w-8 bg-primary" : "w-2 bg-white/20"
                }`}
              />
            ))}
          </div>
          <button type="button" className="p-2 hover:bg-white/10 rounded-full transition-colors shrink-0 touch-manipulation" aria-label="Presentation view">
            <Maximize className="size-4 sm:size-5 text-white/60" />
          </button>
        </div>
      </div>

      <main className="relative w-full h-full">
        {/* Slide 1 — Cover (from investor pitch) */}
        <Slide isActive={currentSlide === 0} direction={direction}>
          <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center">
            <div className="max-w-5xl text-center space-y-4 sm:space-y-6 md:space-y-8 backdrop-ignore px-1">
              <div className="flex flex-wrap justify-center gap-2 mb-2">
                <span className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] sm:text-xs font-black uppercase tracking-[0.15em] sm:tracking-[0.2em] border border-primary/20">
                  Company profile
                </span>
              </div>
              <p className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter font-heading leading-[0.95] sm:leading-none">
                oneVone<span className="text-primary">Studios</span>
              </p>
              <p className="text-lg sm:text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white/90 px-1">
                The next generation of competitive rewards for EA Sport FC tournaments
              </p>
              <p className="text-sm sm:text-lg md:text-xl text-slate-400 font-medium max-w-3xl mx-auto font-display leading-relaxed px-2">
                Tiered Leagues · Cash Prizes · Sponsor-Backed Events for EA SPORTS FC
              </p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-primary italic font-heading mt-2 sm:mt-4 px-2">
                &quot;The Premier League of Online FC&quot;
              </p>
              <div className="pt-4 sm:pt-8">
                <button
                  type="button"
                  onClick={nextSlide}
                  className="group flex items-center gap-2 sm:gap-3 mx-auto bg-white text-black px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-primary hover:text-white transition-all transform active:scale-95 touch-manipulation w-full max-w-xs sm:w-auto justify-center"
                >
                  Begin
                  <ChevronRight className="size-4 sm:size-5 group-hover:translate-x-1 transition-transform shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </Slide>

        {/* Slide 2 — Problem */}
        <Slide isActive={currentSlide === 1} direction={direction}>
          <div className="max-w-6xl w-full mx-auto space-y-8 md:space-y-12">
            <div className="text-center space-y-4 sm:space-y-6 px-1">
              <h2 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading">
                The <span className="text-red-500 italic">Problem</span>
              </h2>
              <p className="text-base sm:text-xl md:text-2xl lg:text-3xl text-slate-300 font-medium leading-relaxed max-w-4xl mx-auto">
                Competitive FC gaming is massive but <span className="text-white font-bold">fragmented</span> and{" "}
                <span className="text-white font-bold">unprofessional</span>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-red-500/50 transition-colors group">
                <div className="size-14 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-500 mb-6 group-hover:scale-110 transition-transform">
                  <Globe className="size-8" />
                </div>
                <h3 className="text-lg sm:text-2xl font-bold font-heading uppercase mb-2 sm:mb-3">Fragmented Tournaments</h3>
                <p className="text-slate-400 font-medium text-sm sm:text-lg">Discord servers and random sites.</p>
              </div>

              <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-red-500/50 transition-colors group">
                <div className="size-14 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-500 mb-6 group-hover:scale-110 transition-transform">
                  <Layers className="size-8" />
                </div>
                <h3 className="text-lg sm:text-2xl font-bold font-heading uppercase mb-2 sm:mb-3">No Structured Leagues</h3>
                <p className="text-slate-400 font-medium text-sm sm:text-lg">Lack of consistent progression or seasonal formats.</p>
              </div>

              <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 hover:border-red-500/50 transition-colors group">
                <div className="size-14 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-500 mb-6 group-hover:scale-110 transition-transform">
                  <DollarSign className="size-8" />
                </div>
                <h3 className="text-lg sm:text-2xl font-bold font-heading uppercase mb-2 sm:mb-3">Zero Monetization</h3>
                <p className="text-slate-400 font-medium text-sm sm:text-lg">Streamers and players struggle to monetize skill.</p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/30 bg-primary/10 px-4 sm:px-8 py-6 sm:py-10 text-center mt-6 sm:mt-8">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 animate-pulse" />
              <p className="relative z-10 text-base sm:text-xl md:text-2xl lg:text-3xl font-black text-white uppercase tracking-tight leading-snug">
                Millions of gamers want <span className="text-primary">structured</span>, <span className="text-primary">fair</span>, and{" "}
                <span className="text-primary">rewarding</span> competition.
              </p>
            </div>
          </div>
        </Slide>

        {/* Slide 3 — Solution */}
        <Slide isActive={currentSlide === 2} direction={direction}>
          <div className="max-w-7xl w-full flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16 items-center min-w-0">
            <div className="flex-1 space-y-6 sm:space-y-8 w-full min-w-0">
              <h2 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                The <span className="text-primary italic">Solution</span>
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-slate-300 font-medium leading-relaxed">
                oneVoneStudios is a web-based competitive platform for EA Sports FC, built with full cross-play support and a 20-tier league
                system modeled after real-world football structures.
              </p>
              <ul className="space-y-3 sm:space-y-5">
                {[
                  { icon: Calendar, title: "Structured, seasonal leagues with promotion and relegation" },
                  { icon: ArrowUpRight, title: "Promotion battles and relegation survival mechanics" },
                  { icon: Wallet, title: "Paid-entry competitions with cash prizes (50% platform rake)" },
                  { icon: Shield, title: "Built-in verification & anti-cheat layers" },
                  { icon: Trophy, title: "A fully sponsor-backed Elite Champions League" },
                  { icon: Video, title: "Mandatory live match streaming via Twitch and YouTube" },
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 sm:gap-4 items-start group">
                    <div className="size-9 sm:size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-black transition-colors">
                      <item.icon className="size-4 sm:size-5" />
                    </div>
                    <p className="text-sm sm:text-base md:text-lg font-heading tracking-tight text-slate-200 leading-snug">{item.title}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 w-full flex justify-center lg:justify-end shrink-0">
              <div className="w-full max-w-[min(100%,20rem)] sm:max-w-md flex flex-col gap-1.5 sm:gap-2 relative mx-auto lg:mx-0">
                <div className="absolute -inset-10 bg-primary/5 blur-3xl rounded-full -z-10" />
                <div className="absolute -right-4 -top-4 size-24 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 -z-10" />

                <div className="bg-primary text-black p-3 sm:p-5 rounded-t-2xl sm:rounded-t-3xl text-center font-black uppercase text-sm sm:text-xl shadow-[0_0_30px_rgba(var(--primary),0.3)] transform hover:-translate-y-1 transition-transform cursor-default">
                  League 1 (Elite)
                </div>
                <div className="bg-primary/90 text-black p-3 sm:p-4 text-center font-bold uppercase text-xs sm:text-lg mx-1.5 sm:mx-2 transform hover:-translate-y-1 transition-transform cursor-default">
                  League 2
                </div>
                <div className="bg-primary/70 text-black p-3 sm:p-4 text-center font-bold uppercase text-xs sm:text-base mx-2 sm:mx-4 transform hover:-translate-y-1 transition-transform cursor-default">
                  League 3
                </div>
                <div className="bg-white/20 text-white p-3 sm:p-4 text-center font-medium uppercase text-xs sm:text-base mx-3 sm:mx-6">...</div>
                <div className="bg-white/10 text-white p-3 sm:p-4 text-center font-medium uppercase text-xs sm:text-base mx-4 sm:mx-8">League 19</div>
                <div className="bg-white/5 text-white p-4 sm:p-5 rounded-b-2xl sm:rounded-b-3xl text-center font-medium uppercase border border-white/10 mx-5 sm:mx-10 text-xs sm:text-sm text-slate-400">
                  League 20 (Free Entry)
                </div>
              </div>
            </div>
          </div>
        </Slide>

        {/* Slide 4 — How it works */}
        <Slide isActive={currentSlide === 3} direction={direction}>
          <div className="max-w-7xl w-full flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-14 items-stretch lg:items-center min-w-0">
            <div className="flex-1 min-w-0 space-y-6 sm:space-y-8 w-full lg:max-w-2xl order-2 lg:order-1">
              <h2 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                How It <span className="text-primary italic">Works</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                {[
                  {
                    step: "01",
                    icon: Users,
                    title: "Sign Up & Join",
                    desc: "Start free in League 20 or enter paid tiers (League 1: $150 → League 19: $20).",
                  },
                  {
                    step: "02",
                    icon: Gamepad2,
                    title: "Play Your Season",
                    desc: "20 players, 19 matches. Automated scheduling & EA cross-play result tracking.",
                  },
                  {
                    step: "03",
                    icon: Video,
                    title: "Stream & Verify",
                    desc: "Mandatory live-streaming. EA verification + VOD reviews ensure 100% integrity.",
                  },
                  {
                    step: "04",
                    icon: Trophy,
                    title: "Earn & Progress",
                    desc: "Top 3 promote, bottom 3 drop. Win cash prizes and qualify for the $5K+ Champions League.",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/5 border border-white/10 hover:border-primary/50 transition-colors group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-2 sm:p-4 opacity-10 font-black text-4xl sm:text-6xl font-heading group-hover:opacity-20 group-hover:text-primary transition-all">
                      {item.step}
                    </div>
                    <div className="size-10 sm:size-12 rounded-xl sm:rounded-2xl bg-primary/20 flex items-center justify-center text-primary mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                      <item.icon className="size-5 sm:size-6" />
                    </div>
                    <h4 className="text-base sm:text-xl font-bold font-heading uppercase tracking-tight text-white mb-1 sm:mb-2">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-400 font-medium leading-relaxed relative z-10">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full flex justify-center lg:justify-end lg:flex-1 lg:min-w-0 order-1 lg:order-2">
              <div className="relative w-full max-w-md sm:max-w-xl lg:max-w-2xl rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(var(--primary),0.15)] group">
                <img
                  src="/images/home.png"
                  alt="oneVoneStudios dashboard — league table and next match"
                  className="w-full h-auto object-cover object-top transform group-hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-[#0a0c10]/40 to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8">
                  <div className="px-3 sm:px-4 py-1 sm:py-1.5 bg-primary text-black text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-full inline-block mb-2 sm:mb-3">
                    Live Dashboard
                  </div>
                  <p className="text-sm sm:text-lg md:text-xl font-bold text-white leading-tight">Automated League Tables & Match Scheduling</p>
                </div>
              </div>
            </div>
          </div>
        </Slide>

        {/* Slide 5 — Contact (from pitch slide 13) */}
        <Slide isActive={currentSlide === 4} direction={direction}>
          <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center">
            <div className="text-center space-y-6 sm:space-y-8 px-4 py-8 sm:p-12 backdrop-ignore w-full max-w-4xl mx-auto">
              <h2 className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter uppercase font-heading leading-[0.9] sm:leading-[0.85]">
                Let&apos;s Build the <br /> <span className="text-primary italic">Future</span> of FC
              </h2>
              <p className="text-base sm:text-xl md:text-2xl text-white font-bold max-w-2xl mx-auto font-display mb-8 sm:mb-12 px-1">
                Partnerships, press, or general inquiries — we&apos;d love to hear from you.
              </p>
              <div className="p-5 sm:p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl sm:rounded-3xl inline-block text-left space-y-3 sm:space-y-4 w-full max-w-md mx-auto">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <Globe className="size-5 sm:size-6 text-primary shrink-0" />
                  <span className="text-sm sm:text-lg md:text-xl font-bold break-all">onevonestudios.com</span>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <Users className="size-5 sm:size-6 text-primary shrink-0" />
                  <span className="text-sm sm:text-lg md:text-xl font-bold break-all">chris@onevonestudios.com</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center pt-6 sm:pt-8">
                <a
                  href="mailto:chris@onevonestudios.com"
                  className="px-8 sm:px-10 py-4 sm:py-5 bg-white text-black rounded-2xl sm:rounded-3xl font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-primary hover:text-white transition-all transform hover:scale-105 active:scale-95 shadow-2xl shadow-white/10 text-center touch-manipulation"
                >
                  Get in touch
                </a>
              </div>
              <div className="pt-12 sm:pt-20 text-[10px] sm:text-xs font-black uppercase tracking-[0.35em] sm:tracking-[0.5em] text-white/40 leading-relaxed">
                Company profile | January 2026
              </div>
            </div>
          </div>
        </Slide>
      </main>

      <div className="absolute bottom-0 left-0 w-full z-50 flex justify-between items-center gap-2 sm:gap-4 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-2 sm:px-6 sm:py-4 md:p-8 bg-gradient-to-t from-[#0a0c10] via-[#0a0c10]/95 to-transparent md:bg-none">
        <div className="text-[10px] sm:text-xs font-black uppercase tracking-wider sm:tracking-widest text-white/40 font-heading min-w-0 truncate pr-2">
          Slide {currentSlide + 1} <span className="mx-1 sm:mx-2">/</span> {totalSlides}
        </div>
        <div className="flex gap-2 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="size-11 sm:size-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all disabled:opacity-20 disabled:cursor-not-allowed group touch-manipulation"
            aria-label="Previous slide"
          >
            <ChevronLeft className="size-5 sm:size-6 text-white group-hover:-translate-x-1 transition-transform" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            disabled={currentSlide === totalSlides - 1}
            className="size-11 sm:size-14 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all group touch-manipulation"
            aria-label="Next slide"
          >
            <ChevronRight className="size-5 sm:size-6 text-white group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
