import { 
  Megaphone, 
  Users, 
  Target, 
  Globe, 
  TrendingUp, 
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils";

export function GoToMarketSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-8">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--accent-coral)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-6 md:px-8 flex flex-col h-full justify-center gap-6">
        {/* Header */}
        <div className="text-center space-y-2 mt-2">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Go-To-Market Strategy
          </h2>
          <p className="text-base md:text-lg font-bold text-primary uppercase tracking-widest">
            Influencer-Led. Community-Driven. Capital-Efficient.
          </p>
        </div>

        {/* Main Content: 3 Phases (Columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 items-stretch w-full mt-2">
          
          {/* Phase 1: Launch */}
          <PhaseCard 
            phase="Phase 1"
            title="Season 1 Launch"
            timeline="Months 1-3"
            color="bg-primary/10 border-primary/30"
            glow="shadow-[0_0_30px_hsl(var(--primary)/0.15)]"
            accent="text-primary"
            target="100-200 paying players, Africa first (NG, GH, KE, SA)"
            channels={[
              { icon: <Megaphone className="w-4 h-4" />, text: "5-10 FC creators (5k-50k followers, Tier 2 reach)" },
              { icon: <Users className="w-4 h-4" />, text: "Organic seeding (WhatsApp, Discord, Reddit, X)" },
              { icon: <Target className="w-4 h-4" />, text: "Paid social pilot ($500-$1,000 test budget)" }
            ]}
            cac="$5-10"
            ltv="~$26"
            ratio="~3.5x"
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
            target="Scale to ~1,000 paying players via testimonials & referrals"
            channels={[
              { icon: <Megaphone className="w-4 h-4" />, text: "Content + referral loops" },
              { icon: <Gamepad2 className="w-4 h-4" />, text: "NBA 2K added in Year 2 (~10,000 players cross-game)" },
              { icon: <Globe className="w-4 h-4" />, text: "Expansion to 10 priority countries" }
            ]}
            cac="$10-20"
            ltv="~$26"
            ratio="~1.7x"
            ratioColor="text-amber-400"
          />

          {/* Phase 3: Global */}
          <PhaseCard 
            phase="Phase 3"
            title="Global Expansion"
            timeline="Year 3+"
            color="bg-accent-purple/10 border-accent-purple/30"
            glow="hover:shadow-[0_0_30px_hsl(var(--accent-purple)/0.15)]"
            accent="text-accent-purple"
            target="Southeast Asia + LATAM, 3-5 supported titles"
            channels={[
              { icon: <Target className="w-4 h-4" />, text: "Paid marketing at scale (with proven LTV:CAC)" },
              { icon: <Globe className="w-4 h-4" />, text: "Localization + regional Champions Leagues" },
              { icon: <TrendingUp className="w-4 h-4" />, text: "B2B licensing and brand sponsorships" }
            ]}
            cac="$20-30"
            ltv="~$26"
            ratio="~1.0x"
            ratioColor="text-destructive"
          />
        </div>

        {/* Bottom: Unit Economics Summary & Map */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 w-full mt-2">
          
          {/* LTV:CAC Ratio Bar (7 cols) */}
          <div className="md:col-span-7 bg-surface/50 border border-white/10 rounded-2xl p-5 backdrop-blur-md flex flex-col justify-center gap-3 shadow-xl">
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> Modeled LTV:CAC Evolution
              </h4>
            </div>

            {/* The Ratio Bars */}
            <div className="space-y-3">
              <RatioBar year="Phase 1" ratio="~3.5x" width="w-[100%]" color="bg-emerald-500" />
              <RatioBar year="Phase 2" ratio="~1.7x" width="w-[50%]" color="bg-amber-400" />
              <RatioBar year="Phase 3" ratio="~1.0x" width="w-[30%]" color="bg-destructive" />
            </div>
            
            <div className="mt-1 flex items-start gap-2 bg-black/30 p-2.5 rounded-lg border border-white/5">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 leading-snug">
                <strong className="text-slate-300">Note:</strong> Ratios degrade as paid acquisition scales — this is expected and acceptable as long as blended LTV grows from upsells (cards, marketplace, B2B layer).
              </p>
            </div>
          </div>

          {/* Geographic Expansion Map (5 cols) */}
          <div className="md:col-span-5 bg-surface/50 border border-white/10 rounded-2xl p-5 backdrop-blur-md flex flex-col justify-center gap-4 relative overflow-hidden group shadow-xl">
            <Globe className="absolute -right-8 -bottom-8 w-40 h-40 text-white/5 group-hover:text-white/10 transition-colors" strokeWidth={1} />
            
            <h4 className="text-sm font-black text-white uppercase tracking-wider mb-1 relative z-10">
              Geographic Expansion
            </h4>
            
            <div className="flex items-center justify-between relative z-10 mt-2">
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center shadow-[0_0_15px_hsl(var(--primary)/0.2)]">
                  <span className="text-sm font-black text-primary">P1</span>
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">Africa</span>
              </div>
              
              <ArrowRight className="w-5 h-5 text-slate-600" />
              
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                  <span className="text-sm font-black text-blue-400">P2</span>
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">SEA</span>
              </div>
              
              <ArrowRight className="w-5 h-5 text-slate-600" />
              
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-accent-purple/20 border border-accent-purple/50 flex items-center justify-center shadow-[0_0_15px_hsl(var(--accent-purple)/0.2)]">
                  <span className="text-sm font-black text-accent-purple">P3</span>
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
      "relative flex flex-col bg-surface/40 backdrop-blur-xl border rounded-3xl p-5 md:p-6 transition-all duration-300 hover:-translate-y-1 group overflow-hidden h-full",
      color,
      glow
    )}>
      {/* Background Phase Number */}
      <div className="absolute -right-4 -top-6 text-[8rem] font-black text-white/5 pointer-events-none select-none leading-none group-hover:text-white/10 transition-colors">
        {phase.split(' ')[1]}
      </div>

      {/* Header */}
      <div className="relative z-10 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className={cn("text-xs font-black uppercase tracking-widest", accent)}>{phase}</span>
          {isCurrent && (
            <span className="bg-primary text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full animate-pulse shadow-[0_0_10px_hsl(var(--primary)/0.5)]">
              Current
            </span>
          )}
        </div>
        <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider leading-tight mb-1">
          {title}
        </h3>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{timeline}</span>
      </div>

      {/* Target Box */}
      <div className="relative z-10 bg-black/30 border border-white/5 rounded-xl p-3 mb-4">
        <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Target</div>
        <div className="text-xs font-bold text-white leading-snug">{target}</div>
      </div>

      {/* Channels List */}
      <div className="relative z-10 flex-1 mb-6">
        <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">Channels</div>
        <ul className="space-y-2.5">
          {channels.map((channel, i: number) => (
            <li key={i} className="flex items-start gap-2.5">
              <div className={cn("mt-0.5 shrink-0", accent)}>{channel.icon}</div>
              <span className="text-xs font-medium text-slate-300 leading-snug">{channel.text}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Economics Footer */}
      <div className="relative z-10 grid grid-cols-3 gap-2 pt-3 border-t border-white/10 mt-auto bg-black/20 -mx-5 md:-mx-6 -mb-5 md:-mb-6 px-5 md:px-6 pb-5 md:pb-6">
        <div>
          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">CAC</div>
          <div className="text-base font-black text-white">{cac}</div>
        </div>
        <div>
          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">LTV</div>
          <div className="text-base font-black text-white">{ltv}</div>
        </div>
        <div className="text-right">
          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Ratio</div>
          <div className={cn("text-base font-black flex items-center justify-end gap-1", ratioColor)}>
            {ratio}
          </div>
        </div>
      </div>
    </div>
  );
}

function RatioBar({ year, ratio, width, color }: { year: string, ratio: string, width: string, color: string }) {
  return (
    <div className="flex items-center gap-3 group">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest w-14 shrink-0">{year}</span>
      <div className="flex-1 h-5 bg-black/30 rounded-r-md rounded-l-sm overflow-hidden relative border border-white/5">
        <div className={cn(
          "absolute top-0 left-0 h-full transition-all duration-1000 ease-out flex items-center justify-end pr-2",
          width,
          color
        )}>
          <span className="text-[10px] font-black text-black/70">{ratio}</span>
        </div>
      </div>
    </div>
  );
}
