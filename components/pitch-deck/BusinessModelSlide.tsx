import { 
  Gamepad2, 
  Smartphone, 
  CreditCard, 
  Tv, 
  Handshake, 
  CheckCircle2,
  TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";

export function BusinessModelSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--emerald-500)/0.05),transparent_60%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_bottom_left,hsl(var(--primary)/0.05),transparent_60%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        
        {/* Header */}
        <div className="text-center space-y-3 mt-2">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.1] max-w-5xl mx-auto">
            Five Revenue Streams. Two Pricing Tiers.
          </h2>
          <p className="text-[10px] md:text-xs font-medium text-slate-400 tracking-widest max-w-3xl mx-auto">
            * "~92% gross margin" applies to platform take on entry fees only (entry minus payment processing + streaming infra). It is not a company-wide gross margin.
          </p>
        </div>

        {/* Top: Revenue Streams (Horizontal Row) */}
        <div className="w-full mt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
            
            <RevenueStreamCard 
              num="01"
              title="Console Entry"
              timeline="[YEAR 1+]"
              desc="Premium pricing: $10-100/season. Primary near-term revenue driver."
              metric="~$54 / player / year"
              icon={<Gamepad2 className="w-4 h-4" />}
              color="border-primary/50 bg-primary/10"
              iconColor="text-primary bg-primary/20"
              titleColor="text-primary"
            />
            
            <RevenueStreamCard 
              num="02"
              title="Mobile Entry"
              timeline="[YEAR 2+]"
              desc="Volume pricing: $5-25/season. Mass-market revenue at scale."
              metric="~$18 / player / year"
              icon={<Smartphone className="w-4 h-4" />}
              color="border-accent-purple/50 bg-accent-purple/10"
              iconColor="text-accent-purple bg-accent-purple/20"
              titleColor="text-accent-purple"
            />

            <RevenueStreamCard 
              num="03"
              title="Promo Cards"
              timeline="[YEAR 1+]"
              desc="Player trades + first-party drops. 12% fee on secondary sales."
              metric="~$0.30-1.00 / player / season"
              icon={<CreditCard className="w-4 h-4" />}
              color="border-white/10 bg-white/5"
              iconColor="text-white bg-white/10"
              titleColor="text-white"
            />

            <RevenueStreamCard 
              num="04"
              title="Spectator Econ"
              timeline="[YEAR 3+]"
              desc="Affiliate links (betting, fantasy), in-stream ads, pick'em."
              metric="~$15M/year at 1M players"
              icon={<Tv className="w-4 h-4" />}
              color="border-blue-400/30 bg-blue-400/5"
              iconColor="text-blue-400 bg-blue-400/10"
              titleColor="text-blue-400"
            />

            <RevenueStreamCard 
              num="05"
              title="B2B Licensing"
              timeline="[YEAR 4+]"
              desc="Champions League title sponsorship, regional federations, cups."
              metric="$17.5M/year potential"
              icon={<Handshake className="w-4 h-4" />}
              color="border-amber-400/30 bg-amber-400/5"
              iconColor="text-amber-400 bg-amber-400/10"
              titleColor="text-amber-400"
            />

          </div>
        </div>

        {/* Bottom: Unit Economics Comparison */}
        <div className="w-full flex-1 flex flex-col justify-center mt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Console Economics */}
            <EconomicsBox 
              title="Console Player"
              subtitle="Intermediate Tier, $40 entry"
              revenue="$12/season"
              revenueSub="(30% of $40)"
              cogs="~$1"
              cogsSub="(payments + streaming infra)"
              margin="~$11 (~92%)"
              ltv="$48"
              cac="$10-13"
              ratio="3.7-4.8x"
              theme="console"
            />

            {/* Mobile Economics */}
            <EconomicsBox 
              title="Mobile Player"
              subtitle="Intermediate Tier, $10 entry"
              revenue="$3/season"
              revenueSub="(30% of $10)"
              cogs="~$0.50"
              cogsSub="(lower bandwidth)"
              margin="~$2.50 (~83%)"
              ltv="$12"
              cac="$3-5"
              ratio="2.4-4.0x"
              theme="mobile"
            />

            {/* Blended Economics */}
            <div className="bg-gradient-to-br from-primary/20 to-accent-purple/20 border border-white/20 rounded-3xl p-6 flex flex-col justify-between shadow-[0_0_40px_rgba(0,255,200,0.1)] relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent-purple/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-wider">Blended</h3>
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">60% mobile, 40% console at scale</p>
                  </div>
                </div>
              </div>

              <div className="relative z-10 grid grid-cols-2 gap-3 mt-4">
                <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Average LTV</div>
                  <div className="text-2xl font-black text-white">~$26</div>
                </div>
                <div className="bg-black/30 rounded-xl p-3 border border-white/10">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Average CAC</div>
                  <div className="text-2xl font-black text-white">~$7</div>
                </div>
                <div className="col-span-2 bg-emerald-500/20 rounded-xl p-3 border border-emerald-500/30 flex justify-between items-center shadow-inner">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest">LTV:CAC Ratio</div>
                  <div className="text-2xl font-black text-emerald-400 flex items-center gap-2">
                    ~3.8x <CheckCircle2 className="w-5 h-5" strokeWidth={3} />
                  </div>
                </div>
              </div>
              <p className="text-[9px] text-slate-400 italic mt-3 text-center">These figures are model assumptions. Pilot data will replace them.</p>
            </div>

          </div>
        </div>

        {/* Bottom Highlight */}
        <div className="w-full bg-primary/10 border-l-4 border-primary p-4 rounded-r-2xl backdrop-blur-md shadow-2xl mt-2">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-300">
                <strong className="text-white">Mobile</strong> drives volume; <strong className="text-white">console</strong> drives premium ARPU and brand positioning.
              </p>
            </div>
            <div className="bg-primary text-[#02040A] px-4 py-1.5 rounded-lg font-black uppercase tracking-widest text-xs text-center shrink-0">
              Combined model targets sustainable LTV:CAC &gt; 2x
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

// --- Helper Components ---

function RevenueStreamCard({ 
  num, title, timeline, desc, metric, icon, color, iconColor, titleColor 
}: { 
  num: string; title: string; timeline: string; desc: string; metric: string; icon: React.ReactNode; color: string; iconColor: string; titleColor: string;
}) {
  return (
    <div className={cn(
      "relative flex flex-col bg-surface/40 backdrop-blur-xl border rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 group overflow-hidden h-full",
      color
    )}>
      {/* Background Number */}
      <div className="absolute -right-2 -bottom-4 text-[6rem] font-black text-white/5 pointer-events-none select-none leading-none group-hover:text-white/10 transition-colors">
        {num}
      </div>

      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", iconColor)}>
          {icon}
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-black/40 px-2 py-1 rounded">
          {timeline}
        </span>
      </div>

      <div className="relative z-10 flex-1 flex flex-col">
        <h4 className={cn("font-black uppercase tracking-wider mb-2 text-sm leading-tight", titleColor)}>
          {title}
        </h4>
        <p className="text-xs text-slate-300 font-medium leading-snug mb-4 flex-1">
          {desc}
        </p>
        <div className="bg-black/50 border border-white/5 px-2.5 py-2 rounded-lg mt-auto">
          <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest leading-tight flex items-start gap-1.5">
            <span className="text-sm leading-none">💰</span> {metric}
          </p>
        </div>
      </div>
    </div>
  );
}

function EconomicsBox({ 
  title, subtitle, revenue, revenueSub, cogs, cogsSub, margin, ltv, cac, ratio, theme 
}: { 
  title: string; subtitle: string; revenue: string; revenueSub: string; cogs: string; cogsSub: string; margin: string; ltv: string; cac: string; ratio: string; theme: 'console' | 'mobile';
}) {
  
  const isConsole = theme === 'console';
  const bgClass = isConsole ? "bg-slate-900/80 border-slate-700" : "bg-primary/10 border-primary/30";
  const iconClass = isConsole ? "bg-slate-800 text-slate-300" : "bg-primary/20 text-primary";
  const titleClass = isConsole ? "text-white" : "text-primary";
  const Icon = isConsole ? Gamepad2 : Smartphone;

  return (
    <div className={cn("backdrop-blur-xl border rounded-3xl p-5 flex flex-col h-full", bgClass)}>
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", iconClass)}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h3 className={cn("text-xl font-black uppercase tracking-wider", titleClass)}>{title}</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{subtitle}</p>
        </div>
      </div>

      {/* Waterfall */}
      <div className="space-y-2 mb-4 flex-1">
        <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
          <div className="flex flex-col">
            <span className="text-slate-300 font-bold text-xs">Platform revenue</span>
            <span className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">{revenueSub}</span>
          </div>
          <span className="text-base font-black text-white">{revenue}</span>
        </div>
        
        <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
          <div className="flex flex-col">
            <span className="text-destructive/90 font-bold text-xs">Direct costs</span>
            <span className="text-[8px] text-slate-500 font-medium uppercase tracking-wider">{cogsSub}</span>
          </div>
          <span className="text-base font-black text-destructive">-{cogs}</span>
        </div>
        
        <div className="flex justify-between items-center pt-1">
          <span className="text-emerald-400 font-black text-xs uppercase tracking-wider">Contribution</span>
          <span className="text-lg font-black text-emerald-400">{margin}</span>
        </div>
      </div>

      {/* LTV/CAC */}
      <div className="bg-black/40 rounded-xl p-3 border border-white/5 mt-auto">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">LTV (4 seasons)</span>
          <span className="text-xs font-black text-white">{ltv}</span>
        </div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target CAC</span>
          <span className="text-xs font-black text-white">{cac}</span>
        </div>
        <div className="flex justify-between items-center border-t border-white/10 pt-2">
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">LTV:CAC</span>
          <span className="text-base font-black text-emerald-400 flex items-center gap-1.5">
            {ratio} <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={3} />
          </span>
        </div>
      </div>

    </div>
  );
}
