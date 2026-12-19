"use client";

import styles from "@/components/pitch-deck/deck.module.css";

import React from "react";
import { DeckControls, useDeck } from "@/components/pitch-deck/DeckControls";
import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand";
import {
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
  const totalSlides = 5;

  const { currentSlide, direction, nextSlide, prevSlide } = useDeck(totalSlides);

  return (
    <div className={`${styles.deck} fixed inset-0 overflow-hidden bg-white`}>
      <div className="absolute top-0 left-0 w-full z-50 flex justify-between items-center gap-2 sm:gap-4 px-4 pt-[max(0.5rem,env(safe-area-inset-top,0px))] pb-2 sm:px-6 sm:py-4 md:px-8 border-b bg-white">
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
                  i === currentSlide ? "w-8 bg-teal-600" : "w-2 bg-slate-200"
                }`}
              />
            ))}
          </div>
          <button type="button" className="p-2 hover:bg-teal-50 rounded-full transition-colors shrink-0 touch-manipulation" aria-label="Presentation view">
            <Maximize className="size-4 sm:size-5 text-slate-600" />
          </button>
        </div>
      </div>

      <main className="relative w-full h-full">
        {/* Slide 1 — Cover (from investor pitch) */}
        <Slide isActive={currentSlide === 0} direction={direction}>
          <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center">
            <div className="max-w-5xl text-center space-y-4 sm:space-y-6 md:space-y-8 backdrop-ignore px-1">
              <div className="flex flex-wrap justify-center gap-2 mb-2">
                <span className={styles.ticket}>
                  Company profile
                </span>
              </div>
              <h1 className="text-[10vw] sm:text-6xl md:text-8xl font-black tracking-tighter leading-[0.95] sm:leading-none">
                oneVoneStudios<span className="text-primary">.</span>
              </h1>
              <p className="text-sm sm:text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight text-[#101d30] px-1">
                The next generation of competitive rewards for EA Sport FC tournaments
              </p>
              <p className="text-xs sm:text-lg md:text-xl text-slate-600 font-medium max-w-3xl mx-auto leading-relaxed px-2">
                Tiered Leagues · Cash Prizes · Sponsor-Backed Events for EA SPORTS FC
              </p>
              <p className="text-sm sm:text-xl md:text-2xl font-bold text-[#101d30] mt-2 sm:mt-4 px-2">
                &quot;The Premier League of Online FC&quot;
              </p>
              <div className="pt-4 sm:pt-8">
                <button
                  type="button"
                  onClick={nextSlide}
                  className="group flex items-center gap-2 sm:gap-3 mx-auto bg-[#101d30] text-white px-6 sm:px-8 py-3 sm:py-4 rounded-2xl font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-teal-800 transition-all transform active:scale-95 touch-manipulation w-full max-w-xs sm:w-auto justify-center"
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
          <div className="max-w-6xl w-full mx-auto space-y-8 md:space-y-8">
            <div className="text-center space-y-4 sm:space-y-6 px-1">
              <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter">
                The <span className="text-[#101d30]">Problem</span><span className="text-primary">.</span>
              </h2>
              <p className="text-sm sm:text-xl md:text-2xl lg:text-3xl text-slate-600 font-medium leading-relaxed max-w-4xl mx-auto">
                Competitive FC gaming is massive but <span className="text-[#101d30] font-bold">fragmented</span> and{" "}
                <span className="text-[#101d30] font-bold">unprofessional</span>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-violet-50 border border-slate-200 hover:border-violet-300 transition-colors group">
                <div className="size-14 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-800 mb-6 group-hover:scale-110 transition-transform">
                  <Globe className="size-8" />
                </div>
                <h3 className="text-base sm:text-2xl font-bold uppercase mb-2 sm:mb-3">Fragmented Tournaments</h3>
                <p className="text-slate-600 font-medium text-xs sm:text-lg">Discord servers and random sites.</p>
              </div>

              <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-violet-50 border border-slate-200 hover:border-violet-300 transition-colors group">
                <div className="size-14 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-800 mb-6 group-hover:scale-110 transition-transform">
                  <Layers className="size-8" />
                </div>
                <h3 className="text-base sm:text-2xl font-bold uppercase mb-2 sm:mb-3">No Structured Leagues</h3>
                <p className="text-slate-600 font-medium text-xs sm:text-lg">Lack of consistent progression or seasonal formats.</p>
              </div>

              <div className="p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-violet-50 border border-slate-200 hover:border-violet-300 transition-colors group">
                <div className="size-14 rounded-2xl bg-violet-100 flex items-center justify-center text-violet-800 mb-6 group-hover:scale-110 transition-transform">
                  <DollarSign className="size-8" />
                </div>
                <h3 className="text-base sm:text-2xl font-bold uppercase mb-2 sm:mb-3">Zero Monetization</h3>
                <p className="text-slate-600 font-medium text-xs sm:text-lg">Streamers and players struggle to monetize skill.</p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-primary/30 bg-primary/10 px-4 sm:px-8 py-6 sm:py-10 text-center mt-6 sm:mt-8">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 animate-pulse" />
              <p className="relative z-10 text-sm sm:text-xl md:text-2xl lg:text-3xl font-black text-[#101d30] uppercase tracking-tight leading-snug">
                Millions of gamers want <span className="text-teal-800">structured</span>, <span className="text-teal-800">fair</span>, and{" "}
                <span className="text-teal-800">rewarding</span> competition.
              </p>
            </div>
          </div>
        </Slide>

        {/* Slide 3 — Solution */}
        <Slide isActive={currentSlide === 2} direction={direction}>
          <div className="max-w-7xl w-full flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16 items-center min-w-0">
            <div className="flex-1 space-y-6 sm:space-y-8 w-full min-w-0">
              <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-none">
                The <span className="text-[#101d30]">Solution</span><span className="text-primary">.</span>
              </h2>
              <p className="text-sm sm:text-lg md:text-xl text-slate-600 font-medium leading-relaxed">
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
                    <div className="size-9 sm:size-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-teal-800 shrink-0 mt-0.5 group-hover:bg-primary group-hover:text-black transition-colors">
                      <item.icon className="size-4 sm:size-5" />
                    </div>
                    <p className="text-xs sm:text-base md:text-lg tracking-tight text-slate-600 leading-snug">{item.title}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 w-full flex justify-center lg:justify-end shrink-0">
              <div className="w-full max-w-[min(100%,20rem)] sm:max-w-md flex flex-col gap-1.5 sm:gap-2 relative mx-auto lg:mx-0">
                <div className="absolute -inset-10 bg-primary/5 blur-3xl rounded-full -z-10" />

                <div className="bg-primary text-black p-3 sm:p-5 rounded-t-2xl sm:rounded-t-3xl text-center font-black uppercase text-sm sm:text-xl shadow-sm transform hover:-translate-y-1 transition-transform cursor-default">
                  League 1 (Elite)
                </div>
                <div className="bg-primary/90 text-black p-3 sm:p-4 text-center font-bold uppercase text-xs sm:text-lg mx-1.5 sm:mx-2 transform hover:-translate-y-1 transition-transform cursor-default">
                  League 2
                </div>
                <div className="bg-primary/70 text-black p-3 sm:p-4 text-center font-bold uppercase text-xs sm:text-base mx-2 sm:mx-4 transform hover:-translate-y-1 transition-transform cursor-default">
                  League 3
                </div>
                <div className="bg-slate-100 text-[#101d30] p-3 sm:p-4 text-center font-medium uppercase text-xs sm:text-base mx-3 sm:mx-6">...</div>
                <div className="bg-slate-100 text-[#101d30] p-3 sm:p-4 text-center font-medium uppercase text-xs sm:text-base mx-4 sm:mx-8">League 19</div>
                <div className="bg-slate-100 text-[#101d30] p-4 sm:p-5 rounded-b-2xl sm:rounded-b-3xl text-center font-medium uppercase border border-slate-200 mx-5 sm:mx-10 text-xs sm:text-sm text-slate-600">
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
              <h2 className="text-2xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-none">
                How It <span className="text-[#101d30]">Works</span><span className="text-primary">.</span>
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
                    className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-200 hover:border-primary/50 transition-colors group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-2 sm:p-4 opacity-10 font-black text-3xl sm:text-6xl group-hover:opacity-20 group-hover:text-teal-800 transition-all">
                      {item.step}
                    </div>
                    <div className="size-10 sm:size-12 rounded-xl sm:rounded-2xl bg-primary/20 flex items-center justify-center text-teal-800 mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
                      <item.icon className="size-5 sm:size-6" />
                    </div>
                    <h4 className="text-sm sm:text-xl font-bold uppercase tracking-tight text-[#101d30] mb-1 sm:mb-2">{item.title}</h4>
                    <p className="text-[11px] sm:text-sm text-slate-600 font-medium leading-relaxed relative z-10">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full flex justify-center lg:justify-end lg:flex-1 lg:min-w-0 order-1 lg:order-2">
              <div className="relative w-full max-w-md sm:max-w-xl lg:max-w-2xl rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 shadow-sm group">
                <Image
                  width={3020}
                  height={1648}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  src="/images/home.png"
                  alt="oneVoneStudios dashboard — league table and next match"
                  className="w-full h-auto object-cover object-top transform group-hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/90 to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8">
                  <div className="px-3 sm:px-4 py-1 sm:py-1.5 bg-primary text-black text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-full inline-block mb-2 sm:mb-3">
                    Live Dashboard
                  </div>
                  <p className="text-xs sm:text-lg md:text-xl font-bold text-[#101d30] leading-tight">Automated League Tables & Match Scheduling</p>
                </div>
              </div>
            </div>
          </div>
        </Slide>

        {/* Slide 5 — Contact (from pitch slide 13) */}
        <Slide isActive={currentSlide === 4} direction={direction}>
          <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center">
            <div className="text-center space-y-6 sm:space-y-8 px-4 py-8 sm:p-12 backdrop-ignore w-full max-w-4xl mx-auto">
              <h2 className="text-2xl sm:text-4xl md:text-6xl font-black tracking-tighter leading-none sm:leading-none">
                Let&apos;s Build the <br /> <span className="text-[#101d30]">Future</span> of FC<span className="text-primary">.</span>
              </h2>
              <p className="text-sm sm:text-xl md:text-2xl text-[#101d30] font-bold max-w-2xl mx-auto mb-8 sm:mb-12 px-1">
                Partnerships, press, or general inquiries — we&apos;d love to hear from you.
              </p>
              <div className="p-5 sm:p-8 bg-violet-50 border border-slate-200 rounded-2xl sm:rounded-3xl inline-block text-left space-y-3 sm:space-y-4 w-full max-w-md mx-auto">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <Globe className="size-5 sm:size-6 text-teal-800 shrink-0" />
                  <span className="text-xs sm:text-lg md:text-xl font-bold break-all">onevonestudios.com</span>
                </div>
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <Users className="size-5 sm:size-6 text-teal-800 shrink-0" />
                  <span className="text-xs sm:text-lg md:text-xl font-bold break-all">chris@onevonestudios.com</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center pt-6 sm:pt-8">
                <a
                  href="mailto:chris@onevonestudios.com"
                  className="px-8 sm:px-10 py-4 sm:py-5 bg-[#101d30] text-white rounded-2xl sm:rounded-3xl font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-teal-800 transition-all transform hover:scale-105 active:scale-95 shadow-sm text-center touch-manipulation"
                >
                  Get in touch
                </a>
              </div>
              <div className="pt-12 sm:pt-20 text-[10px] sm:text-xs font-black uppercase tracking-[0.35em] sm:tracking-[0.5em] text-slate-600 leading-relaxed">
                Company profile | January 2026
              </div>
            </div>
          </div>
        </Slide>
      </main>

      <DeckControls current={currentSlide} total={totalSlides} previous={prevSlide} next={nextSlide} />
    </div>
  );
}
