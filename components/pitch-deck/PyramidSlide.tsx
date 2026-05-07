import { Trophy, ArrowUp, ArrowDown, CreditCard, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function PyramidSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-background snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_bottom,hsl(var(--primary)/0.05),transparent_70%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        {/* Header */}
        <div className="text-center space-y-4 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            The Football Pyramid
          </h2>
          <p className="text-sm md:text-lg font-bold text-primary tracking-widest max-w-4xl mx-auto leading-relaxed">
            4 skill tiers × 4 divisions = 16 leagues per ecosystem.<br/>
            <span className="text-white">320 active competitive seats per platform per season.</span>
          </p>
        </div>

        {/* Main Content: The Pyramid */}
        <div className="flex-1 flex flex-col items-center justify-center relative w-full my-8 gap-4">
          
          {/* ELITE TIER */}
          <PyramidTier 
            level="ELITE"
            price="$80-100 entry"
            divisions={["Elite Premier", "Elite Regional", "Elite Conference", "Elite Academy"]}
            colorClass="from-amber-400 via-yellow-500 to-amber-600"
            borderClass="border-amber-400/50 shadow-[0_0_30px_rgba(251,191,36,0.2)]"
            textClass="text-amber-400"
            width="w-[85%] md:w-[60%]"
            isTop
          />

          {/* ADVANCED TIER */}
          <PyramidTier 
            level="ADVANCED"
            price="$50-80 entry"
            divisions={["Advanced Premier", "Advanced Regional", "Advanced Conference", "Advanced Academy"]}
            colorClass="from-slate-300 via-slate-400 to-slate-500"
            borderClass="border-slate-300/50 shadow-[0_0_20px_rgba(203,213,225,0.1)]"
            textClass="text-slate-300"
            width="w-[90%] md:w-[70%]"
          />

          {/* INTERMEDIATE TIER */}
          <PyramidTier 
            level="INTERMEDIATE"
            price="$10-40 entry"
            divisions={["Intermediate Premier", "Intermediate Regional", "Intermediate Conference", "Intermediate Academy"]}
            colorClass="from-orange-400 via-orange-500 to-orange-600"
            borderClass="border-orange-400/50 shadow-[0_0_20px_rgba(251,146,60,0.1)]"
            textClass="text-orange-400"
            width="w-[95%] md:w-[80%]"
          />

          {/* BEGINNERS TIER */}
          <PyramidTier 
            level="BEGINNERS"
            price="FREE"
            divisions={["Beginners Premier", "Beginners Regional", "Beginners Conference", "Beginners Academy"]}
            colorClass="from-emerald-400 via-emerald-500 to-emerald-600"
            borderClass="border-emerald-400/50 shadow-[0_0_20px_rgba(52,211,153,0.1)]"
            textClass="text-emerald-400"
            width="w-[100%] md:w-[90%]"
            isBottom
          />

          {/* Floating Promotion/Relegation Arrows (Desktop) */}
          <div className="hidden md:flex absolute left-[5%] top-1/2 -translate-y-1/2 flex-col items-center gap-2">
            <div className="h-48 w-1 bg-gradient-to-t from-emerald-500 via-amber-500 to-transparent rounded-full relative">
              <div className="absolute -top-4 -left-2.5 bg-background p-1 rounded-full">
                <ArrowUp className="w-6 h-6 text-amber-500" strokeWidth={3} />
              </div>
            </div>
            <span className="text-sm font-black text-white uppercase tracking-widest rotate-180" style={{ writingMode: 'vertical-rl' }}>
              Promotion
            </span>
          </div>

          <div className="hidden md:flex absolute right-[5%] top-1/2 -translate-y-1/2 flex-col items-center gap-2">
            <span className="text-sm font-black text-white uppercase tracking-widest" style={{ writingMode: 'vertical-rl' }}>
              Relegation
            </span>
            <div className="h-48 w-1 bg-gradient-to-b from-amber-500 via-emerald-500 to-transparent rounded-full relative">
              <div className="absolute -bottom-4 -left-2.5 bg-background p-1 rounded-full">
                <ArrowDown className="w-6 h-6 text-emerald-500" strokeWidth={3} />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Callout Dashboard Strip */}
        <div className="w-full max-w-5xl mx-auto z-20 bg-[#0a0f1a]/80 border border-white/10 rounded-2xl p-4 backdrop-blur-xl shadow-2xl flex flex-col lg:flex-row gap-5 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          
          {/* Rules Section */}
          <div className="flex-1 flex flex-col justify-center gap-3 lg:pr-2">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.15)]">
                  <ArrowUp className="w-5 h-5 text-emerald-400" strokeWidth={3} />
                </div>
                <div className="leading-none">
                  <div className="text-sm font-black text-white">TOP 3</div>
                  <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mt-0.5">Promote</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="leading-none text-right">
                  <div className="text-sm font-black text-white">BOTTOM 3</div>
                  <div className="text-[10px] font-bold text-destructive uppercase tracking-widest mt-0.5">Relegate</div>
                </div>
                <div className="w-9 h-9 rounded-lg bg-destructive/20 flex items-center justify-center border border-destructive/20 shadow-[0_0_10px_rgba(239,68,68,0.15)]">
                  <ArrowDown className="w-5 h-5 text-destructive" strokeWidth={3} />
                </div>
              </div>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg py-1.5 px-3 flex items-center justify-center gap-2">
              <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-[11px] text-amber-200 font-medium">
                <strong className="text-amber-400">Top 4 Elite</strong> qualify for seasonal Champions League (16 players)
              </span>
            </div>
          </div>

          {/* Promo Cards Section */}
          <div className="flex-1 flex flex-col justify-center gap-2 lg:pl-5 pt-4 lg:pt-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-purple to-primary flex items-center justify-center shadow-lg">
                  <CreditCard className="w-4 h-4 text-white" />
                </div>
                <h4 className="text-sm font-black text-white uppercase tracking-wider">
                  Promotional Cards
                </h4>
              </div>
              <div className="bg-black/50 border border-accent-purple/30 px-2 py-1 rounded text-[9px] font-bold text-accent-purple uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3 h-3" /> 12% Fee
              </div>
            </div>
            <p className="text-[11px] text-slate-300 leading-snug">
              Top 3 finishers earn one tradeable Promotional Card scoped to a specific tier/division. Cards are eligibility tokens, not discounts. Players still pay full entry. Cards may be applied, sold, or traded.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function PyramidTier({ 
  level, 
  price, 
  divisions, 
  colorClass, 
  borderClass, 
  textClass,
  width,
  isTop = false,
  isBottom = false
}: { 
  level: string, 
  price: string, 
  divisions: string[], 
  colorClass: string, 
  borderClass: string,
  textClass: string,
  width: string,
  isTop?: boolean,
  isBottom?: boolean
}) {
  return (
    <div className={cn(
      "relative flex flex-col items-center justify-center p-4 md:p-6 bg-surface/80 backdrop-blur-xl border-t-4 transition-all duration-300 hover:scale-[1.02] group",
      borderClass,
      width,
      isTop ? "rounded-t-3xl" : "",
      isBottom ? "rounded-b-3xl" : "border-b border-b-white/5"
    )}>
      {/* Background Gradient Glow */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-gradient-to-b",
        colorClass,
        isTop ? "rounded-t-3xl" : "",
        isBottom ? "rounded-b-3xl" : ""
      )}></div>

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between w-full gap-4">
        {/* Left: Tier Name & Price */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left shrink-0">
          <h3 className={cn("text-2xl md:text-3xl font-black uppercase tracking-widest drop-shadow-md", textClass)}>
            {level}
          </h3>
          <div className="bg-black/40 px-3 py-1 rounded-full mt-1 border border-white/10">
            <span className="text-sm font-bold text-white uppercase tracking-wider">{price}</span>
          </div>
        </div>

        {/* Right: Divisions (Desktop: Row, Mobile: Grid) */}
        <div className="flex flex-wrap justify-center md:justify-end gap-2 md:gap-3 w-full">
          {divisions.map((div, i) => (
            <div key={i} className="bg-white/5 border border-white/10 px-3 py-1.5 rounded text-xs md:text-sm font-medium text-slate-300 whitespace-nowrap">
              {div}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
