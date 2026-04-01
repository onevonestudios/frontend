"use client";

import { Trophy, Cast, Coins, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    id: 1,
    title: "Join a League",
    description: "Enter the ecosystem. Start in our free leagues to test your skills, or buy-in directly to pro tiers for higher stakes.",
    icon: Trophy,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/20",
    badge: "Start Free",
    badgeColor: "bg-primary",
  },
  {
    id: 2,
    title: "Live Matches",
    description: "Stream gameplay live in real time on Twitch or YouTube for community transparency. No disputes, just pure gameplay.",
    icon: Cast,
    color: "text-accent-purple",
    bg: "bg-accent-purple/10",
    border: "border-accent-purple/20",
  },
  {
    id: 3,
    title: "Rank & Earn",
    description: "Finish in the top 5 of your league and claim your share of the prize pool. The higher you rank, the bigger the reward.",
    icon: Coins,
    color: "text-accent-coral",
    bg: "bg-accent-coral/10",
    border: "border-accent-coral/20",
  },
];

const PathToProSection = () => {
  const [activeStep, setActiveStep] = useState(1);

  // Auto-cycle through steps for the infographic
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev >= 3 ? 1 : prev + 1));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 md:py-32 bg-white relative overflow-hidden">
      {/* Decorative background lines */}
      <div className="absolute inset-0 pointer-events-none opacity-5">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-pattern)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 font-bold text-xs tracking-widest uppercase mb-6">
            How It Works
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 font-heading uppercase text-slate-900">
            Your Path to <span className="text-primary">Glory</span>
          </h2>
          <p className="text-muted-foreground font-medium text-lg leading-relaxed">
            Three steps to monetize your skills and climb the ranks. From your first free entry to the Champions League podium.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* Left: Interactive Steps List */}
          <div className="flex flex-col gap-6">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isActive = activeStep === step.id;
              
              return (
                <div 
                  key={step.id}
                  onClick={() => setActiveStep(step.id)}
                  className={cn(
                    "relative p-6 md:p-8 rounded-3xl border-2 cursor-pointer transition-all duration-500 group overflow-hidden",
                    isActive 
                      ? `bg-white shadow-2xl shadow-slate-200/50 ${step.border} scale-100` 
                      : "bg-slate-50 border-transparent hover:bg-slate-100 scale-[0.98] opacity-70 hover:opacity-100"
                  )}
                >
                  {/* Active highlight bar */}
                  <div className={cn(
                    "absolute left-0 top-0 bottom-0 w-1.5 transition-all duration-500",
                    isActive ? step.bg.replace('/10', '') : "bg-transparent"
                  )} />

                  <div className="flex gap-6 items-start">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-500",
                      isActive ? step.bg : "bg-slate-200 text-slate-400"
                    )}>
                      <Icon className={cn("w-7 h-7", isActive ? step.color : "text-slate-500")} />
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className={cn(
                          "text-2xl font-black uppercase font-heading tracking-wider transition-colors duration-500",
                          isActive ? "text-slate-900" : "text-slate-600"
                        )}>
                          {step.title}
                        </h3>
                        {step.badge && (
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-white transition-opacity duration-500",
                            step.badgeColor,
                            isActive ? "opacity-100" : "opacity-0"
                          )}>
                            {step.badge}
                          </span>
                        )}
                      </div>
                      <p className={cn(
                        "font-medium leading-relaxed transition-all duration-500",
                        isActive ? "text-muted-foreground" : "text-slate-500 line-clamp-1"
                      )}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Dynamic Infographic Display */}
          <div className="relative w-full aspect-square max-w-[500px] mx-auto lg:max-w-none flex items-center justify-center">
            {/* Base circle track */}
            <div className="absolute inset-4 rounded-full border-2 border-dashed border-slate-200 animate-[spin_60s_linear_infinite]" />
            <div className="absolute inset-12 rounded-full border border-slate-100" />
            
            {/* Central Hub */}
            <div className="relative z-20 w-48 h-48 rounded-full bg-white shadow-2xl border border-slate-100 flex items-center justify-center flex-col gap-2 transition-all duration-500">
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 scale-110",
                STEPS[activeStep - 1].bg
              )}>
                {(() => {
                  const ActiveIcon = STEPS[activeStep - 1].icon;
                  return <ActiveIcon className={cn("w-8 h-8", STEPS[activeStep - 1].color)} />;
                })()}
              </div>
              <span className="font-black text-3xl font-heading text-slate-900">
                Step {activeStep}
              </span>
            </div>

            {/* Orbiting Elements based on active step */}
            <div className="absolute inset-0 z-10 transition-all duration-700 ease-in-out" style={{ transform: `rotate(${(activeStep - 1) * 120}deg)` }}>
              {/* Node 1 */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center shadow-lg shadow-primary/20" style={{ transform: `rotate(-${(activeStep - 1) * 120}deg)` }}>
                <Trophy className="w-6 h-6 text-primary" />
              </div>
              {/* Node 2 */}
              <div className="absolute bottom-1/4 right-0 translate-x-1/2 translate-y-1/2 w-16 h-16 rounded-full bg-accent-purple/10 border-2 border-accent-purple flex items-center justify-center shadow-lg shadow-accent-purple/20" style={{ transform: `rotate(-${(activeStep - 1) * 120}deg)` }}>
                <Cast className="w-6 h-6 text-accent-purple" />
              </div>
              {/* Node 3 */}
              <div className="absolute bottom-1/4 left-0 -translate-x-1/2 translate-y-1/2 w-16 h-16 rounded-full bg-accent-coral/10 border-2 border-accent-coral flex items-center justify-center shadow-lg shadow-accent-coral/20" style={{ transform: `rotate(-${(activeStep - 1) * 120}deg)` }}>
                <Coins className="w-6 h-6 text-accent-coral" />
              </div>
            </div>

            {/* Connecting lines to center */}
            <svg className="absolute inset-0 w-full h-full -z-10" viewBox="0 0 500 500">
              <line x1="250" y1="250" x2="250" y2="0" className={cn("stroke-2 transition-colors duration-500", activeStep === 1 ? "stroke-primary" : "stroke-slate-100")} strokeDasharray="4 4" />
              <line x1="250" y1="250" x2="466" y2="375" className={cn("stroke-2 transition-colors duration-500", activeStep === 2 ? "stroke-accent-purple" : "stroke-slate-100")} strokeDasharray="4 4" />
              <line x1="250" y1="250" x2="34" y2="375" className={cn("stroke-2 transition-colors duration-500", activeStep === 3 ? "stroke-accent-coral" : "stroke-slate-100")} strokeDasharray="4 4" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PathToProSection;
