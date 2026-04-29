import React from "react";
import { 
  UserPlus, 
  ShieldCheck, 
  Video, 
  Gamepad2, 
  Trophy, 
  RefreshCw, 
  Smartphone
} from "lucide-react";
import { cn } from "@/lib/utils";

export function HowItWorksSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col lg:flex-row overflow-hidden bg-[#02040A] snap-start shrink-0">
      
      {/* --- CUSTOM STYLES FOR MARQUEE & TEXTURE --- */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marqueeLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marqueeRight {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .animate-marquee-left {
          animation: marqueeLeft 40s linear infinite;
        }
        .animate-marquee-right {
          animation: marqueeRight 40s linear infinite;
        }
        .text-outline {
          -webkit-text-stroke: 2px rgba(255,255,255,0.08);
          color: transparent;
        }
        .text-outline-primary {
          -webkit-text-stroke: 2px rgba(0, 255, 200, 0.15);
          color: transparent;
        }
        .text-outline-purple {
          -webkit-text-stroke: 2px rgba(168, 85, 247, 0.15);
          color: transparent;
        }
      `}} />

      {/* --- BACKGROUND MARQUEE (THE RULES) --- */}
      <div className="absolute top-[15%] left-[-10%] w-[120%] -rotate-6 z-0 pointer-events-none flex flex-col gap-8 opacity-60">
        <div className="w-[200%] flex animate-marquee-left">
          <div className="w-1/2 flex justify-around text-6xl md:text-8xl font-black uppercase tracking-tighter text-outline">
            <span>Same Rules • Same Structure • Max Accessibility •</span>
            <span>Same Rules • Same Structure • Max Accessibility •</span>
          </div>
          <div className="w-1/2 flex justify-around text-6xl md:text-8xl font-black uppercase tracking-tighter text-outline">
            <span>Same Rules • Same Structure • Max Accessibility •</span>
            <span>Same Rules • Same Structure • Max Accessibility •</span>
          </div>
        </div>
        <div className="w-[200%] flex animate-marquee-right">
          <div className="w-1/2 flex justify-around text-6xl md:text-8xl font-black uppercase tracking-tighter text-outline">
            <span>One Platform • Two Ecosystems • Same Loop •</span>
            <span>One Platform • Two Ecosystems • Same Loop •</span>
          </div>
          <div className="w-1/2 flex justify-around text-6xl md:text-8xl font-black uppercase tracking-tighter text-outline">
            <span>One Platform • Two Ecosystems • Same Loop •</span>
            <span>One Platform • Two Ecosystems • Same Loop •</span>
          </div>
        </div>
      </div>

      {/* --- LEFT PANE: CONSOLE --- */}
      <div className="relative w-full lg:w-1/2 h-1/2 lg:h-full bg-gradient-to-br from-slate-950 to-transparent border-b lg:border-b-0 lg:border-r border-white/5 flex items-center justify-center lg:justify-start lg:pl-16 overflow-hidden group">
        {/* Massive Watermark */}
        <Gamepad2 className="absolute -left-20 top-1/2 -translate-y-1/2 w-[120vw] lg:w-[800px] h-[120vw] lg:h-[800px] text-primary/[0.03] -rotate-12 group-hover:text-primary/[0.05] transition-colors duration-1000" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col gap-2 lg:gap-4 w-full px-8 lg:px-0 lg:max-w-md">
          <div className="w-16 h-16 lg:w-24 lg:h-24 rounded-2xl lg:rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_50px_hsl(var(--primary)/0.15)] mb-2 lg:mb-4">
            <Gamepad2 className="w-8 h-8 lg:w-12 lg:h-12 text-primary" />
          </div>
          <h2 className="text-6xl lg:text-[8rem] font-black uppercase tracking-tighter leading-[0.85] text-outline-primary">
            Console
          </h2>
          <p className="text-lg lg:text-2xl font-bold text-white uppercase tracking-widest mt-2 lg:mt-4">
            Players <span className="text-primary">vs</span> Console
          </p>
        </div>
      </div>

      {/* --- RIGHT PANE: MOBILE --- */}
      <div className="relative w-full lg:w-1/2 h-1/2 lg:h-full bg-gradient-to-bl from-indigo-950/50 to-transparent flex items-center justify-center lg:justify-end lg:pr-16 overflow-hidden group">
        {/* Massive Watermark */}
        <Smartphone className="absolute -right-20 top-1/2 -translate-y-1/2 w-[120vw] lg:w-[800px] h-[120vw] lg:h-[800px] text-accent-purple/[0.03] rotate-12 group-hover:text-accent-purple/[0.05] transition-colors duration-1000" />
        
        {/* Content */}
        <div className="relative z-10 flex flex-col gap-2 lg:gap-4 w-full px-8 lg:px-0 lg:max-w-md items-start lg:items-end text-left lg:text-right">
          <div className="w-16 h-16 lg:w-24 lg:h-24 rounded-2xl lg:rounded-3xl bg-accent-purple/10 border border-accent-purple/20 flex items-center justify-center shadow-[0_0_50px_hsl(var(--accent-purple)/0.15)] mb-2 lg:mb-4">
            <Smartphone className="w-8 h-8 lg:w-12 lg:h-12 text-accent-purple" />
          </div>
          <h2 className="text-6xl lg:text-[8rem] font-black uppercase tracking-tighter leading-[0.85] text-outline-purple">
            Mobile
          </h2>
          <p className="text-lg lg:text-2xl font-bold text-white uppercase tracking-widest mt-2 lg:mt-4">
            Players <span className="text-accent-purple">vs</span> Mobile
          </p>
        </div>
      </div>

      {/* --- CENTER OBELISK (THE LOOP) --- */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] lg:w-full max-w-[500px] h-auto lg:h-[88vh] max-h-[900px] z-20 flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.8)] rounded-3xl">
        
        {/* Obelisk Header */}
        <div className="bg-white text-black p-6 lg:p-8 rounded-t-3xl text-center relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(0,0,0,0.05),transparent)]"></div>
          <h3 className="text-2xl lg:text-3xl font-black uppercase tracking-tighter leading-none relative z-10">
            One Platform.<br/>
            <span className="text-slate-500">Same Competitive Loop.</span>
          </h3>
        </div>

        {/* Obelisk Body */}
        <div className="flex-1 bg-[#050505]/90 backdrop-blur-3xl border-x border-b border-white/10 rounded-b-3xl p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden">
          
          {/* Glowing center line */}
          <div className="absolute left-[3.25rem] lg:left-[3.75rem] top-12 bottom-28 w-0.5 bg-gradient-to-b from-primary via-accent-purple to-primary opacity-30"></div>

          <div className="flex flex-col gap-5 lg:gap-7 relative z-10 mt-2 lg:mt-4">
            <TimelineNode 
              num="01" title="REGISTER" icon={<UserPlus/>} 
              desc="Choose your league, pay entry fee" 
              sub="Same structure, different pricing" 
            />
            <TimelineNode 
              num="02" title="VERIFY" icon={<ShieldCheck/>} 
              desc="Skill verification places you in the right tier" 
              sub="Console OR Mobile" 
            />
            <TimelineNode 
              num="03" title="STREAM" icon={<Video/>} 
              desc="Match must be streamed (Twitch/YouTube)" 
              sub="Works on both platforms" 
              highlight 
            />
            <TimelineNode 
              num="04" title="COMPETE" icon={<Gamepad2/>} 
              desc="Play matches, submit results, tables update live" 
              sub="Separate competitive pools" 
            />
            <TimelineNode 
              num="05" title="EARN" icon={<Trophy/>} 
              desc="Top 3 win cash + promotion cards" 
              sub="Same prize structure, scaled to entry fee" 
            />
          </div>

          {/* Repeat Button */}
          <div className="mt-8 lg:mt-auto pt-6 w-full relative z-10 shrink-0">
            <div className="w-full bg-gradient-to-r from-primary/30 via-accent-purple/30 to-primary/30 p-[1px] rounded-2xl">
              <div className="bg-black/80 backdrop-blur-md rounded-2xl p-4 lg:p-5 flex items-center justify-center gap-3 group cursor-default hover:bg-black transition-colors">
                <RefreshCw className="w-5 h-5 lg:w-6 lg:h-6 text-white group-hover:animate-spin-slow" />
                <span className="text-white font-black uppercase tracking-widest text-sm lg:text-base">Repeat Next Season</span>
              </div>
            </div>
          </div>

        </div>
      </div>

    </section>
  );
}

// --- Helper Components ---

function TimelineNode({ num, title, icon, desc, sub, highlight = false }: { num: string, title: string, icon: React.ReactNode, desc: string, sub: string, highlight?: boolean }) {
  return (
    <div className="flex gap-5 lg:gap-6 items-start group">
      {/* Node */}
      <div className="relative z-10 flex flex-col items-center shrink-0">
        <div className={cn(
          "w-12 h-12 lg:w-14 lg:h-14 rounded-2xl flex items-center justify-center border-2 transition-all duration-500 group-hover:scale-110 group-hover:-rotate-3",
          highlight 
            ? "bg-white border-white text-black shadow-[0_0_30px_rgba(255,255,255,0.6)]" 
            : "bg-black border-white/10 text-white group-hover:border-white/40 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
        )}>
          {icon && React.cloneElement(icon as React.ReactElement, { className: "w-5 h-5 lg:w-6 lg:h-6" })}
        </div>
      </div>
      
      {/* Content */}
      <div className="flex flex-col pt-1 lg:pt-1.5">
        <div className="flex items-baseline gap-3">
          <span className={cn(
            "text-xs lg:text-sm font-black",
            highlight ? "text-white/50" : "text-white/20 group-hover:text-primary/50 transition-colors"
          )}>{num}</span>
          <h4 className={cn(
            "text-lg lg:text-xl font-black uppercase tracking-widest",
            highlight ? "text-white" : "text-slate-300 group-hover:text-white transition-colors"
          )}>{title}</h4>
        </div>
        <p className="text-xs lg:text-sm text-slate-400 mt-1 leading-snug max-w-[280px]">{desc}</p>
        <div className="mt-2 inline-block">
          <span className="bg-primary/10 border border-primary/20 text-primary px-2 py-1 rounded text-[9px] lg:text-[10px] font-bold uppercase tracking-widest">
            {sub}
          </span>
        </div>
      </div>
    </div>
  );
}
