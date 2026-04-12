"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Coins,
  Crown,
  Medal,
  ShieldCheck,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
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
      className={`absolute inset-0 w-full h-full transition-all duration-500 ease-in-out ${
        isActive ? "opacity-100 translate-x-0 z-10" : "opacity-0 translate-x-8 pointer-events-none z-0"
      }`}
    >
      <div className="w-full h-full bg-[#0B1120] text-white overflow-hidden relative flex flex-col">
        {/* Background Accents */}
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
        
        {/* Slide Content */}
        <div className="flex-1 p-8 md:p-16 flex flex-col relative z-10">
          {children}
        </div>

        {/* Slide Footer */}
        <div className="h-16 border-t border-white/10 px-8 md:px-16 flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em] text-slate-500 relative z-10 bg-[#0B1120]/80 backdrop-blur-sm">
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
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 md:p-8 font-sans">
      
      {/* Deck Controls */}
      <div className="w-full max-w-[1200px] flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-white/50 text-sm font-bold uppercase tracking-widest">
            <Presentation className="w-5 h-5" />
            Pitch Deck
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={prevSlide}
            disabled={currentSlide === 1}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-white/70 font-bold text-sm min-w-[60px] text-center">
            {currentSlide} / {totalSlides}
          </div>
          <button 
            onClick={nextSlide}
            disabled={currentSlide === totalSlides}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Deck Container - 16:9 Aspect Ratio */}
      <div className="w-full max-w-[1200px] aspect-video md:aspect-[16/9] min-h-[600px] relative rounded-2xl overflow-hidden shadow-[0_0_100px_rgba(16,185,129,0.15)] border border-white/10 bg-[#0B1120]">
        
        {/* Slide 1: Title */}
        <Slide slideNumber={1} totalSlides={totalSlides} isActive={currentSlide === 1}>
          <div className="flex-1 flex flex-col justify-center items-center text-center">
            <div className="inline-flex rounded-full border border-emerald-500/30 bg-emerald-500/10 px-6 py-2 text-sm font-bold uppercase tracking-[0.3em] text-emerald-400 mb-8">
              Seed Round 2026
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tight text-white mb-8">
              oneVone<span className="text-emerald-500">Studios</span>
            </h1>
            <p className="text-2xl md:text-4xl font-medium text-slate-300 max-w-4xl leading-snug">
              Democratizing Competitive Gaming & Esports for the Everyday Player.
            </p>
          </div>
        </Slide>

        {/* Slide 2: The Problem/Solution Hook */}
        <Slide slideNumber={2} totalSlides={totalSlides} isActive={currentSlide === 2}>
          <div className="flex-1 flex flex-col justify-center">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-12 max-w-4xl leading-tight">
              Players enjoy gaming more when <span className="text-emerald-400">skill, rewards, and progression</span> live in one system.
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                <TrendingUp className="w-12 h-12 text-emerald-400 mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">Promotion & Relegation</h3>
                <p className="text-slate-400 text-lg leading-relaxed">Instead of isolated matches, players fight to move up divisions and avoid dropping down in live leagues.</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                <Coins className="w-12 h-12 text-amber-400 mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">Meaningful Rewards</h3>
                <p className="text-slate-400 text-lg leading-relaxed">Every match has meaning: prize money, ranking gains, season rewards, and visible progression.</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
                <Crown className="w-12 h-12 text-indigo-400 mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">The Aspiration Layer</h3>
                <p className="text-slate-400 text-lg leading-relaxed">The best performers qualify into a premium Champions League that concentrates visibility and rewards.</p>
              </div>
            </div>
          </div>
        </Slide>

        {/* Slide 3: Product UI - Home */}
        <Slide slideNumber={3} totalSlides={totalSlides} isActive={currentSlide === 3}>
          <div className="flex-1 flex flex-col h-full">
            <div className="mb-8">
              <h2 className="text-4xl md:text-5xl font-black text-white">The Live Competition Dashboard</h2>
              <p className="text-xl text-slate-400 mt-2">Keeping players focused on what comes next and why it matters.</p>
            </div>
            <div className="flex-1 relative rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50">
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
              <h2 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
                A structured ecosystem that drives <span className="text-emerald-400">habit formation</span>.
              </h2>
              <p className="text-xl text-slate-400 mb-10 leading-relaxed">
                oneVone borrows from the most compelling mechanics in competitive sport: rise if you perform, fall if you do not.
              </p>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Swords className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">Seasonal Engagement</h4>
                    <p className="text-slate-400">Recurring league cycles create social accountability.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-400">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white">Prestige & Retention</h4>
                    <p className="text-slate-400">Rank advancement converts ordinary play into commitment.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl p-8 w-full">
              <div className="space-y-4">
                {[
                  { name: "Champions League", tone: "bg-amber-500/20 text-amber-300 border-amber-500/30" },
                  { name: "Premier Division", tone: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
                  { name: "Elite Division", tone: "bg-sky-500/20 text-sky-300 border-sky-500/30" },
                  { name: "Advanced Division", tone: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
                  { name: "Open Division", tone: "bg-slate-500/20 text-slate-300 border-slate-500/30" },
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
                <h2 className="text-4xl md:text-5xl font-black text-white">Rewarding Top Players</h2>
                <p className="text-xl text-slate-400 mt-2">When players can see earnings and wallet balances, achievement has a real outcome.</p>
              </div>
              <div className="bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-lg font-bold border border-emerald-500/30 whitespace-nowrap self-start md:self-auto">
                Monetization Engine
              </div>
            </div>
            <div className="flex-1 relative rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50">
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
            <div className="w-24 h-24 rounded-3xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 mb-8 border border-emerald-500/30">
              <ShieldCheck className="w-12 h-12" />
            </div>
            <h2 className="text-5xl md:text-7xl font-black text-white mb-8 max-w-5xl leading-tight">
              Ready to change the game?
            </h2>
            <p className="text-2xl text-slate-400 max-w-3xl mb-12 leading-relaxed">
              We are currently raising our Seed round to accelerate user acquisition and expand our engineering team.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <button className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-lg px-8 py-4 rounded-full transition-all flex items-center gap-3">
                <Download className="w-6 h-6" />
                Download Full Deck
              </button>
              <Link href="/" className="bg-white/10 hover:bg-white/20 text-white font-bold text-lg px-8 py-4 rounded-full transition-all border border-white/10">
                Contact Founders
              </Link>
            </div>
          </div>
        </Slide>

      </div>

      {/* Keyboard Hint */}
      <div className="mt-6 text-white/40 text-sm font-medium flex items-center gap-2">
        Use <kbd className="px-2 py-1 bg-white/10 rounded border border-white/20 font-sans">←</kbd> <kbd className="px-2 py-1 bg-white/10 rounded border border-white/20 font-sans">→</kbd> keys to navigate
      </div>

    </main>
  );
}
