"use client";

import styles from "@/components/pitch-deck/deck.module.css";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Coins,
  Crown,
  ShieldCheck,
  Swords,
  TrendingUp,
  Trophy,
  Download,
  Presentation,
} from "lucide-react";

function Slide({
  children,
  slideNumber,
  totalSlides,
  isActive,
}: {
  children: React.ReactNode;
  slideNumber: number;
  totalSlides: number;
  isActive: boolean;
}) {
  return (
    <div
      inert={!isActive}
      className={`absolute inset-0 w-full h-full transition-all duration-500 ease-in-out ${
        isActive ? "opacity-100 translate-x-0 z-10" : "opacity-0 translate-x-8 pointer-events-none z-0"
      }`}
    >
      <div className="w-full h-full bg-white text-[#101d30] overflow-hidden relative flex flex-col">
        {/* Slide Content */}
        <div className="flex-1 overflow-auto p-5 md:p-10 flex flex-col relative z-10">
          {children}
        </div>

        {/* Slide Footer */}
        <div className="h-16 shrink-0 border-t border-dashed border-slate-200 px-8 md:px-16 flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em] text-slate-500 relative z-10 bg-white backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            oneVoneStudios
          </div>
          <div>
            {slideNumber} / {totalSlides}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ElevatorPitch() {
  const [currentSlide, setCurrentSlide] = useState(1);
  const totalSlides = 6;

  const nextSlide = () => setCurrentSlide((prev) => Math.min(prev + 1, totalSlides));
  const prevSlide = () => setCurrentSlide((prev) => Math.max(prev - 1, 1));

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        nextSlide();
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevSlide();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main className={`${styles.deck} min-h-screen bg-white flex flex-col items-center justify-center p-4 md:p-8`}>

      {/* Deck Controls */}
      <div className="w-full max-w-[1200px] flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-slate-600 text-sm font-bold uppercase tracking-widest">
            <Presentation className="w-5 h-5" />
            Pitch Deck
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            aria-label="Previous slide"
            onClick={prevSlide}
            disabled={currentSlide === 1}
            className="w-10 h-10 rounded-full bg-violet-100 hover:bg-teal-100 flex items-center justify-center text-[#101d30] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-slate-600 font-bold text-sm min-w-[60px] text-center">
            {currentSlide} / {totalSlides}
          </div>
          <button
            aria-label="Next slide"
            onClick={nextSlide}
            disabled={currentSlide === totalSlides}
            className="w-10 h-10 rounded-full bg-violet-100 hover:bg-teal-100 flex items-center justify-center text-[#101d30] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Deck Container - 16:9 Aspect Ratio */}
      <div className="w-full max-w-[1200px] aspect-video md:aspect-[16/9] min-h-[600px] relative rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white">

        {/* Slide 1: Title */}
        <Slide slideNumber={1} totalSlides={totalSlides} isActive={currentSlide === 1}>
          <div className="flex-1 flex flex-col justify-center items-center text-center">
            <div className={`${styles.ticket} mb-8`}>
              Seed Round 2026
            </div>
            <h1 className="text-[9vw] md:text-[min(10vw,6rem)] font-black tracking-tight text-[#101d30] mb-8">
              oneVoneStudios<span className="text-primary">.</span>
            </h1>
            <p className="text-2xl md:text-4xl font-medium text-slate-600 max-w-4xl leading-snug">
              Democratizing Competitive Gaming & Esports for the Everyday Player.
            </p>
          </div>
        </Slide>

        {/* Slide 2: The Problem/Solution Hook */}
        <Slide slideNumber={2} totalSlides={totalSlides} isActive={currentSlide === 2}>
          <div className="flex-1 flex flex-col justify-center">
            <h2 className="text-3xl md:text-5xl font-black text-[#101d30] mb-12 max-w-4xl leading-tight">
              Players enjoy gaming more when <span className="text-teal-800">skill, rewards, and progression</span> live in one system<span className="text-primary">.</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="odd:bg-teal-50 even:bg-violet-50 border border-slate-200 rounded-3xl p-6">
                <TrendingUp className="w-12 h-12 text-teal-800 mb-6" />
                <h3 className="text-2xl font-bold text-[#101d30] mb-4">Promotion & Relegation</h3>
                <p className="text-slate-600 text-lg leading-relaxed">Instead of isolated matches, players fight to move up divisions and avoid dropping down in live leagues.</p>
              </div>
              <div className="odd:bg-teal-50 even:bg-violet-50 border border-slate-200 rounded-3xl p-6">
                <Coins className="w-12 h-12 text-amber-800 mb-6" />
                <h3 className="text-2xl font-bold text-[#101d30] mb-4">Meaningful Rewards</h3>
                <p className="text-slate-600 text-lg leading-relaxed">Every match has meaning: prize money, ranking gains, season rewards, and visible progression.</p>
              </div>
              <div className="odd:bg-teal-50 even:bg-violet-50 border border-slate-200 rounded-3xl p-6">
                <Crown className="w-12 h-12 text-indigo-800 mb-6" />
                <h3 className="text-2xl font-bold text-[#101d30] mb-4">The Aspiration Layer</h3>
                <p className="text-slate-600 text-lg leading-relaxed">The best performers qualify into a premium Champions League that concentrates visibility and rewards.</p>
              </div>
            </div>
          </div>
        </Slide>

        {/* Slide 3: Product UI - Home */}
        <Slide slideNumber={3} totalSlides={totalSlides} isActive={currentSlide === 3}>
          <div className="flex-1 flex flex-col h-full">
            <div className="mb-8">
              <h2 className="text-4xl md:text-5xl font-black text-[#101d30]">The Live Competition Dashboard<span className="text-primary">.</span></h2>
              <p className="text-xl text-slate-600 mt-2">Keeping players focused on what comes next and why it matters.</p>
            </div>
            <div className="flex-1 min-h-56 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <Image
                src="/images/home.png"
                alt="Dashboard UI"
                fill
                className="object-contain p-4"
                priority
              />
            </div>
          </div>
        </Slide>

        {/* Slide 4: The League Ecosystem */}
        <Slide slideNumber={4} totalSlides={totalSlides} isActive={currentSlide === 4}>
          <div className="flex-1 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1">
              <h2 className="text-4xl md:text-5xl font-black text-[#101d30] mb-6 leading-tight">
                A structured ecosystem that drives <span className="text-teal-800">habit formation</span><span className="text-primary">.</span>
              </h2>
              <p className="text-xl text-slate-600 mb-10 leading-relaxed">
                oneVone borrows from the most compelling mechanics in competitive sport: rise if you perform, fall if you do not.
              </p>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-teal-800">
                    <Swords className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[#101d30]">Seasonal Engagement</h4>
                    <p className="text-slate-600">Recurring league cycles create social accountability.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-800">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-[#101d30]">Prestige & Retention</h4>
                    <p className="text-slate-600">Rank advancement converts ordinary play into commitment.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 border border-slate-200 rounded-3xl p-8 w-full">
              <div className="space-y-4">
                {[
                  { name: "Champions League", tone: "bg-amber-500/20 text-amber-800 border-amber-500/30" },
                  { name: "Premier Division", tone: "bg-emerald-500/20 text-teal-800 border-emerald-500/30" },
                  { name: "Elite Division", tone: "bg-sky-500/20 text-sky-800 border-sky-500/30" },
                  { name: "Advanced Division", tone: "bg-violet-500/20 text-violet-800 border-violet-500/30" },
                  { name: "Open Division", tone: "bg-slate-500/20 text-slate-600 border-slate-500/30" },
                ].map((div, i) => (
                  <div key={div.name} className={`p-4 rounded-xl border ${div.tone} flex justify-between items-center`}>
                    <span className="font-bold text-lg">{div.name}</span>
                    <span className="text-sm font-bold uppercase tracking-widest opacity-80">Tier {5-i}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Slide>

        {/* Slide 5: Product UI - Wallet & Rewards */}
        <Slide slideNumber={5} totalSlides={totalSlides} isActive={currentSlide === 5}>
          <div className="flex-1 flex flex-col h-full">
            <div className="mb-8 flex flex-col md:flex-row justify-between md:items-end gap-4">
              <div>
                <h2 className="text-4xl md:text-5xl font-black text-[#101d30]">Rewarding Top Players<span className="text-primary">.</span></h2>
                <p className="text-xl text-slate-600 mt-2">When players can see earnings and wallet balances, achievement has a real outcome.</p>
              </div>
              <div className="bg-emerald-500/20 text-teal-800 px-4 py-2 rounded-lg font-bold border border-emerald-500/30 whitespace-nowrap self-start md:self-auto">
                Monetization Engine
              </div>
            </div>
            <div className="flex-1 min-h-56 relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <Image
                src="/images/wallet.png"
                alt="Wallet UI"
                fill
                className="object-contain p-4"
              />
            </div>
          </div>
        </Slide>

        {/* Slide 6: Closing */}
        <Slide slideNumber={6} totalSlides={totalSlides} isActive={currentSlide === 6}>
          <div className="flex-1 flex flex-col justify-center items-center text-center">
            <div className="w-24 h-24 rounded-3xl bg-emerald-500/20 flex items-center justify-center text-teal-800 mb-8 border border-emerald-500/30">
              <ShieldCheck className="w-12 h-12" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-[#101d30] mb-8 max-w-5xl leading-tight">
              Ready to change the game?
                </h2>
            <p className="text-2xl text-slate-600 max-w-3xl mb-12 leading-relaxed">
              We are currently raising our Seed round to accelerate user acquisition and expand our engineering team.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <button className="bg-[#101d30] hover:bg-teal-800 text-white font-black text-lg px-8 py-4 rounded-full transition-all flex items-center gap-3">
                <Download className="w-6 h-6" />
                Download Full Deck
              </button>
              <Link href="/" className="bg-violet-100 hover:bg-teal-100 text-[#101d30] font-bold text-lg px-8 py-4 rounded-full transition-all border border-slate-200">
                Contact Founders
              </Link>
            </div>
          </div>
        </Slide>

      </div>

      {/* Keyboard Hint */}
      <div className="mt-6 text-slate-600 text-sm font-medium flex items-center gap-2">
        Use <kbd className="px-2 py-1 bg-slate-100 rounded border border-slate-200">←</kbd> <kbd className="px-2 py-1 bg-slate-100 rounded border border-slate-200">→</kbd> keys to navigate
      </div>

    </main>
  );
}
