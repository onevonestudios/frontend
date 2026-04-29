import { 
  Megaphone, 
  Users, 
  Target, 
  Globe, 
  TrendingUp, 
  ArrowRight,
  CheckCircle2,
  Gamepad2
} from "lucide-react";
import { cn } from "@/lib/utils";

export function GoToMarketSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-background snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--accent-coral)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        {/* Header */}
        <div className="text-center space-y-4 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Go-To-Market Strategy
          </h2>
          <p className="text-xl md:text-2xl font-bold text-primary uppercase tracking-widest">
            Influencer-Led. Community-Driven. Capital-Efficient.
          </p>
        </div>

        {/* Main Content: 3 Phases (Columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch flex-1 my-4 w-full">
          
          {/* Phase 1: Launch */}
          <PhaseCard 
            phase="Phase 1"
            title="Season 1 Launch"
            timeline="Months 1-3"
            color="bg-primary/10 border-primary/30"
            glow="shadow-[0_0_30px_hsl(var(--primary)/0.15)]"
            accent="text-primary"
            target="100-200 players | Africa (NG, GH, KE, SA)"
            channels={[
              { icon: <Megaphone className="w-4 h-4" />, text: "FC Influencer Partnerships (5-10 creators, 5k-50k followers)" },
              { icon: <Users className="w-4 h-4" />, text: "Organic community seeding (WhatsApp, Discord, Reddit)" },
              { icon: <Target className="w-4 h-4" />, text: "Paid ads ($500-1,000 budget)" }
            ]}
            cac="$5-10"
            ltv="$36"
            ratio="4.5x"
            ratioColor="text-emerald-400"
            isCurrent
          />

          {/* Phase 2: Scale */}
          <PhaseCard 
            phase="Phase 2"
            title="Scale & Expand"
            timeline="Months 4-12"
            color="bg-blue-500/10 border-blue-500/30"
            glow="hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]"
            accent="text-blue-400"
            target="Scale to 1,000 players via winner testimonials + referrals"
            channels={[
              { icon: <Megaphone className="w-4 h-4" />, text: "Content + referrals" },
              { icon: <Gamepad2 className="w-4 h-4" />, text: "Year 2: Add NBA 2K | 10,000 players" },
              { icon: <Globe className="w-4 h-4" />, text: "Expand to 10 countries" }
            ]}
            cac="$10-20"
            ltv="$36"
            ratio="2.4x"
            ratioColor="text-emerald-400"
          />

          {/* Phase 3: Global */}
          <PhaseCard 
            phase="Phase 3"
            title="Global Expansion"
            timeline="Year 3+"
            color="bg-accent-purple/10 border-accent-purple/30"
            glow="hover:shadow-[0_0_30px_hsl(var(--accent-purple)/0.15)]"
            accent="text-accent-purple"
            target="Southeast Asia, LATAM | 3-5 games"
            channels={[
              { icon: <Target className="w-4 h-4" />, text: "Paid marketing at scale" },
              { icon: <Globe className="w-4 h-4" />, text: "Global localization & regional leagues" },
              { icon: <TrendingUp className="w-4 h-4" />, text: "B2B licensing & sponsorships" }
            ]}
            cac="$20-30"
            ltv="$36"
            ratio="1.4x"
            ratioColor="text-amber-400"
          />
        </div>

        {/* Bottom: Unit Economics Summary & Map */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full max-w-6xl mx-auto z-20">
          
          {/* LTV:CAC Ratio Bar (7 cols) */}
          <div className="md:col-span-7 bg-surface/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-center gap-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" /> LTV:CAC Evolution
              </h4>
              <span className="text-xs font-bold bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded uppercase tracking-widest border border-emerald-500/30">
                Payback: 2 seasons (3-4 months)
              </span>
            </div>

            {/* The Ratio Bars */}
            <div className="space-y-4">
              <RatioBar year="Year 1" ratio="4.5x" width="w-[100%]" color="bg-emerald-500" />
              <RatioBar year="Year 2" ratio="2.4x" width="w-[53%]" color="bg-emerald-400" />
              <RatioBar year="Year 3+" ratio="1.4x" width="w-[31%]" color="bg-amber-400" />
            </div>
          </div>

          {/* Geographic Expansion Map (5 cols) */}
          <div className="md:col-span-5 bg-surface/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-center gap-4 relative overflow-hidden group">
            <Globe className="absolute -right-8 -bottom-8 w-40 h-40 text-white/5 group-hover:text-white/10 transition-colors" strokeWidth={1} />
            
            <h4 className="text-lg font-black text-white uppercase tracking-wider mb-2 relative z-10">
              Geographic Expansion
            </h4>
            
            <div className="flex items-center gap-3 relative z-10">
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center">
                  <span className="text-xs font-black text-primary">Y1</span>
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Africa</span>
              </div>
              
              <ArrowRight className="w-4 h-4 text-slate-600" />
              
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center">
                  <span className="text-xs font-black text-blue-400">Y2</span>
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">SEA</span>
              </div>
              
              <ArrowRight className="w-4 h-4 text-slate-600" />
              
              <div className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-accent-purple/20 border border-accent-purple/50 flex items-center justify-center">
                  <span className="text-xs font-black text-accent-purple">Y3</span>
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">LATAM</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function PhaseCard({ 
  phase, 
  title, 
  timeline, 
  color, 
  glow, 
  accent, 
  target, 
  channels, 
  cac, 
  ltv, 
  ratio, 
  ratioColor,
  isCurrent = false
}: {
  phase: string;
  title: string;
  timeline: string;
  color: string;
  glow: string;
  accent: string;
  target: string;
  channels: { icon: React.ReactNode; text: string }[];
  cac: string;
  ltv: string;
  ratio: string;
  ratioColor: string;
  isCurrent?: boolean;
}) {
  return (
    <div className={cn(
      "relative flex flex-col bg-surface/40 backdrop-blur-xl border rounded-3xl p-6 md:p-8 transition-all duration-300 hover:-translate-y-2 group overflow-hidden h-full",
      color,
      glow
    )}>
      {/* Background Phase Number */}
      <div className="absolute -right-4 -top-6 text-[8rem] font-black text-white/5 pointer-events-none select-none leading-none group-hover:text-white/10 transition-colors">
        {phase.split(' ')[1]}
      </div>

      {/* Header */}
      <div className="relative z-10 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className={cn("text-sm font-black uppercase tracking-widest", accent)}>{phase}</span>
          {isCurrent && (
            <span className="bg-primary text-white text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full animate-pulse">
              Current
            </span>
          )}
        </div>
        <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider leading-tight mb-1">
          {title}
        </h3>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{timeline}</span>
      </div>

      {/* Target Box */}
      <div className="relative z-10 bg-black/20 border border-white/5 rounded-xl p-3 mb-6">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Target</div>
        <div className="text-sm font-bold text-white leading-snug">{target}</div>
      </div>

      {/* Channels List */}
      <div className="relative z-10 flex-1 mb-8">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Channels</div>
        <ul className="space-y-3">
          {channels.map((channel, i: number) => (
            <li key={i} className="flex items-start gap-3">
              <div className={cn("mt-0.5 shrink-0", accent)}>{channel.icon}</div>
              <span className="text-sm font-medium text-slate-300 leading-snug">{channel.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Economics Footer */}
      <div className="relative z-10 grid grid-cols-3 gap-2 pt-4 border-t border-white/10 mt-auto">
        <div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">CAC</div>
          <div className="text-lg font-black text-white">{cac}</div>
        </div>
        <div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">LTV</div>
          <div className="text-lg font-black text-white">{ltv}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Ratio</div>
          <div className={cn("text-lg font-black flex items-center justify-end gap-1", ratioColor)}>
            {ratio} {ratioColor.includes('emerald') && <CheckCircle2 className="w-3 h-3" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function RatioBar({ year, ratio, width, color }: { year: string, ratio: string, width: string, color: string }) {
  return (
    <div className="flex items-center gap-4 group">
      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-16 shrink-0">{year}</span>
      <div className="flex-1 h-6 bg-black/20 rounded-r-md rounded-l-sm overflow-hidden relative border border-white/5">
        <div className={cn(
          "absolute top-0 left-0 h-full transition-all duration-1000 ease-out flex items-center justify-end pr-3",
          width,
          color
        )}>
          <span className="text-xs font-black text-black/70">{ratio}</span>
        </div>
      </div>
    </div>
  );
}
