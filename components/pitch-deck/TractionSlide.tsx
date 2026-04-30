import { 
  CheckCircle2, 
  Rocket, 
  Target, 
  Users, 
  DollarSign,
  Gamepad2,
  Activity,
  TrendingUp,
  Smartphone,
  Layers
} from "lucide-react";

export function TractionSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0">
      {/* Massive Watermark */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[12vw] font-black text-white/[0.02] whitespace-nowrap pointer-events-none z-0 tracking-tighter">
        GO-TO-MARKET
      </div>

      {/* 3D Perspective Grid Floor (TRON-style) */}
      <div className="absolute bottom-0 left-0 right-0 h-[60vh] origin-bottom z-0" style={{ transform: 'perspective(1000px) rotateX(60deg)' }}>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--primary)/0.15)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.15)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:linear-gradient(to_bottom,transparent,black)]"></div>
        {/* Glowing horizon line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-primary/50 blur-sm"></div>
      </div>

      {/* Header (Top Left) */}
      <div className="absolute top-12 left-8 md:left-12 z-20 max-w-4xl">
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-black uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60 tracking-tight leading-none mb-2">
          Phased Launch
        </h2>
        <p className="text-xl md:text-2xl text-primary font-bold tracking-widest uppercase flex items-center gap-3">
          <Activity className="w-6 h-6" /> Prove Console Model → Scale with Mobile
        </p>
      </div>

      {/* The Growth Pillars (Bar Chart Timeline) */}
      <div className="absolute bottom-0 left-8 right-8 md:left-12 md:right-12 h-[75vh] flex items-end gap-4 md:gap-6 z-10 pb-8 md:pb-12">
        
        {/* Pillar 1: Console Proof */}
        <div className="relative flex-1 h-[50%] rounded-t-3xl border-t-4 border-t-primary border-x border-x-primary/20 bg-gradient-to-b from-primary/20 to-transparent backdrop-blur-md p-5 md:p-6 flex flex-col transition-all duration-500 hover:-translate-y-4 group shadow-[0_-20px_50px_hsl(var(--primary)/0.1)] hover:shadow-[0_-20px_50px_hsl(var(--primary)/0.2)]">
          <div className="absolute -top-6 left-6 w-12 h-12 rounded-full bg-[#02040A] border-2 border-primary flex items-center justify-center shadow-[0_0_20px_hsl(var(--primary)/0.4)]">
            <Gamepad2 className="w-6 h-6 text-primary" strokeWidth={2.5} />
          </div>
          
          <h3 className="text-xl md:text-2xl font-black text-primary uppercase tracking-wider mt-6 mb-1 leading-tight">
            Phase 1:<br/>Console Proof
          </h3>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block">Q1-Q3 2026</span>
          
          <ul className="space-y-3 flex-1">
            <li className="flex items-start gap-2">
              <Rocket className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Launch:</strong> Season 1, EAFC Console</span>
            </li>
            <li className="flex items-start gap-2">
              <Target className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Target:</strong> 100-200 players</span>
            </li>
            <li className="flex items-start gap-2">
              <Users className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Channel:</strong> 10 FC influencers</span>
            </li>
            <li className="flex items-start gap-2">
              <DollarSign className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Pricing:</strong> $10-100 across 4 tiers</span>
            </li>
          </ul>

          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"/><span className="text-[10px] text-emerald-400 font-bold uppercase leading-tight">Success: 80%+ completion, winners paid</span></div>
            <div className="flex items-start gap-2"><Activity className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/><span className="text-[10px] text-slate-400 font-bold uppercase leading-tight">Validate: PMF, payment infra</span></div>
          </div>
        </div>

        {/* Pillar 2: Mobile Expansion */}
        <div className="relative flex-1 h-[70%] rounded-t-3xl border-t-4 border-t-teal-400 border-x border-x-teal-400/20 bg-gradient-to-b from-teal-400/20 to-transparent backdrop-blur-md p-5 md:p-6 flex flex-col transition-all duration-500 hover:-translate-y-4 group shadow-[0_-20px_50px_rgba(45,212,191,0.1)] hover:shadow-[0_-20px_50px_rgba(45,212,191,0.2)]">
          <div className="absolute -top-6 left-6 w-12 h-12 rounded-full bg-[#02040A] border-2 border-teal-400 flex items-center justify-center shadow-[0_0_20px_rgba(45,212,191,0.4)]">
            <Smartphone className="w-6 h-6 text-teal-400" strokeWidth={2.5} />
          </div>
          
          <h3 className="text-xl md:text-2xl font-black text-teal-400 uppercase tracking-wider mt-6 mb-1 leading-tight">
            Phase 2:<br/>Mobile Expansion
          </h3>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block">Q4 2026 - Q2 2027</span>
          
          <ul className="space-y-3 flex-1">
            <li className="flex items-start gap-2">
              <Rocket className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Launch:</strong> Season 2-3, EAFC Mobile</span>
            </li>
            <li className="flex items-start gap-2">
              <Target className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Target:</strong> 500-1,000 mobile players</span>
            </li>
            <li className="flex items-start gap-2">
              <Users className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Channel:</strong> 15 mobile streamers + creators</span>
            </li>
            <li className="flex items-start gap-2">
              <DollarSign className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Pricing:</strong> $5-25 (lower barrier)</span>
            </li>
          </ul>

          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"/><span className="text-[10px] text-emerald-400 font-bold uppercase leading-tight">Success: 70%+ completion, 2x console</span></div>
            <div className="flex items-start gap-2"><Activity className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/><span className="text-[10px] text-slate-400 font-bold uppercase leading-tight">Validate: Mobile streaming, volume</span></div>
          </div>
        </div>

        {/* Pillar 3: Multi-Game */}
        <div className="relative flex-1 h-[85%] rounded-t-3xl border-t-4 border-t-accent-purple border-x border-x-accent-purple/20 bg-gradient-to-b from-accent-purple/20 to-transparent backdrop-blur-md p-5 md:p-6 flex flex-col transition-all duration-500 hover:-translate-y-4 group shadow-[0_-20px_50px_hsl(var(--accent-purple)/0.1)] hover:shadow-[0_-20px_50px_hsl(var(--accent-purple)/0.2)]">
          <div className="absolute -top-6 left-6 w-12 h-12 rounded-full bg-[#02040A] border-2 border-accent-purple flex items-center justify-center shadow-[0_0_20px_hsl(var(--accent-purple)/0.4)]">
            <Layers className="w-6 h-6 text-accent-purple" strokeWidth={2.5} />
          </div>
          
          <h3 className="text-xl md:text-2xl font-black text-accent-purple uppercase tracking-wider mt-6 mb-1 leading-tight">
            Phase 3:<br/>Multi-Game
          </h3>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block">Q3 2027+</span>
          
          <ul className="space-y-3 flex-1">
            <li className="flex items-start gap-2">
              <Rocket className="w-4 h-4 text-accent-purple shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Launch:</strong> NBA 2K (console + mobile)</span>
            </li>
            <li className="flex items-start gap-2">
              <Target className="w-4 h-4 text-accent-purple shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Target:</strong> 10,000 total players (3 games)</span>
            </li>
            <li className="flex items-start gap-2">
              <Users className="w-4 h-4 text-accent-purple shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug"><strong className="text-white">Channel:</strong> Multi-game influencer network</span>
            </li>
            <li className="flex items-start gap-2">
              <DollarSign className="w-4 h-4 text-accent-purple shrink-0 mt-0.5" />
              <span className="text-xs text-slate-300 leading-snug">
                <strong className="text-white">Target:</strong> $700k+ ARR — illustrative run-rate at ~10k players across 3 titles (roadmap milestone, not historical).
              </span>
            </li>
          </ul>

          <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
            <div className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"/><span className="text-[10px] text-emerald-400 font-bold uppercase leading-tight">Success: 3 games operational</span></div>
            <div className="flex items-start gap-2"><Activity className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"/><span className="text-[10px] text-slate-400 font-bold uppercase leading-tight">Validate: Platform scalability</span></div>
          </div>
        </div>

        {/* Pillar 4: Economics */}
        <div className="relative flex-[1.2] h-[95%] rounded-t-3xl border-t-4 border-t-emerald-500 border-x border-x-emerald-500/20 bg-gradient-to-b from-emerald-500/10 to-transparent backdrop-blur-md p-5 md:p-6 flex flex-col transition-all duration-500 hover:-translate-y-4 group shadow-[0_-30px_60px_rgba(16,185,129,0.15)] hover:shadow-[0_-30px_60px_rgba(16,185,129,0.25)]">
          <div className="absolute -top-6 left-6 w-12 h-12 rounded-full bg-[#02040A] border-2 border-emerald-500 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            <TrendingUp className="w-6 h-6 text-emerald-500" strokeWidth={2.5} />
          </div>
          
          <h3 className="text-xl md:text-2xl font-black text-emerald-400 uppercase tracking-wider mt-6 mb-4 leading-tight">
            Unit Economics<br/>At Scale
          </h3>
          
          <div className="flex flex-col gap-3 h-full">
            {/* Console */}
            <div className="bg-black/30 rounded-xl p-3 border border-white/5">
              <div className="text-[10px] font-black text-primary uppercase mb-2 flex items-center gap-1.5"><Gamepad2 className="w-3 h-3"/> Console</div>
              <div className="flex justify-between text-sm mb-1"><span className="text-slate-400">CAC</span><span className="font-bold text-white">$10-13</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">LTV (4 seasons)</span><span className="font-bold text-white">$48</span></div>
              <div className="flex justify-between text-[10px] mt-2 pt-2 border-t border-white/5"><span className="text-slate-500 uppercase tracking-widest">LTV:CAC</span><span className="text-slate-300 font-bold">3.7-4.8x</span></div>
            </div>
            
            {/* Mobile */}
            <div className="bg-black/30 rounded-xl p-3 border border-white/5">
              <div className="text-[10px] font-black text-teal-400 uppercase mb-2 flex items-center gap-1.5"><Smartphone className="w-3 h-3"/> Mobile</div>
              <div className="flex justify-between text-sm mb-1"><span className="text-slate-400">CAC</span><span className="font-bold text-white">$3-5</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">LTV (4 seasons)</span><span className="font-bold text-white">$12</span></div>
              <div className="flex justify-between text-[10px] mt-2 pt-2 border-t border-white/5"><span className="text-slate-500 uppercase tracking-widest">LTV:CAC</span><span className="text-slate-300 font-bold">2.4-4.0x</span></div>
            </div>
            
            {/* Blended */}
            <div className="bg-emerald-500/20 rounded-xl p-4 border border-emerald-500/30 mt-auto shadow-inner">
              <div className="text-[10px] font-black text-emerald-400 uppercase mb-2 flex items-center gap-1.5"><TrendingUp className="w-3 h-3"/> Blended (60% mob / 40% con)</div>
              <div className="flex justify-between text-sm mb-1"><span className="text-emerald-400/80">CAC</span><span className="font-bold text-white">$6-8</span></div>
              <div className="flex justify-between text-sm"><span className="text-emerald-400/80">LTV (4 seasons)</span><span className="font-bold text-white">~$26</span></div>
              <div className="flex justify-between text-[10px] mt-2 pt-2 border-t border-emerald-500/20"><span className="text-emerald-400/60 uppercase tracking-widest">LTV:CAC</span><span className="text-emerald-400 font-bold">~3.8x</span></div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
