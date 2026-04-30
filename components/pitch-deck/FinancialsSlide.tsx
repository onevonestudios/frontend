import { 
  CheckCircle2,
  Gamepad2,
  Smartphone,
  TrendingUp,
  PieChart,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils";

export function FinancialsSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-6">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--emerald-500)/0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--primary)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-6 md:px-8 flex flex-col h-full justify-between gap-4">
        
        {/* Header */}
        <div className="text-center space-y-2 mt-2 relative">
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-amber-500/20 border border-amber-500/50 text-amber-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1.5 whitespace-nowrap shadow-[0_0_15px_rgba(251,191,36,0.2)]">
            <AlertTriangle className="w-3 h-3" />
            Illustrative Financial Scenario — Forward-looking model based on stated assumptions. Not a forecast.
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.1] mt-4">
            Mobile Drives Volume. <br className="hidden md:block"/>Console Drives Premium.
          </h2>
        </div>

        {/* Top Section: Stacked Bar Chart & Platform Mix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 w-full mt-2">
          
          {/* LEFT: Stacked Bar Chart (7 cols) */}
          <div className="lg:col-span-7 bg-surface/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex flex-col relative overflow-hidden shadow-xl">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" /> Revenue Growth (Illustrative)
            </h3>

            {/* Chart Area */}
            <div className="flex-1 flex items-end justify-between gap-2 md:gap-4 relative mt-6 pb-6 h-[180px]">
              
              {/* Y-Axis Lines */}
              <div className="absolute inset-0 z-0 flex flex-col justify-between pb-6 pointer-events-none opacity-20">
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white"></div>
              </div>

              {/* Bars */}
              <StackedBar year="YEAR 1" console="$55k" mobile="$0" total="$55k" cHeight="h-[10%]" mHeight="h-[0%]" />
              <StackedBar year="YEAR 2" console="$315k" mobile="$135k" total="$450k" cHeight="h-[20%]" mHeight="h-[10%]" />
              <StackedBar year="YEAR 3" console="$1.8M" mobile="$1.4M" total="$3.2M" cHeight="h-[35%]" mHeight="h-[25%]" />
              <StackedBar year="YEAR 5" console="$10.8M" mobile="$17.2M" total="$28M" cHeight="h-[45%]" mHeight="h-[65%]" />
              <StackedBar year="YEAR 10" console="$81M" mobile="$242M" total="$323M" cHeight="h-[60%]" mHeight="h-[100%]" isMax />
            </div>

            {/* Legend */}
            <div className="flex justify-center gap-6 mt-2 pt-3 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-primary"></div>
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Console Revenue</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm bg-teal-400"></div>
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Mobile Revenue</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Platform Mix Evolution (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex-1 flex flex-col shadow-xl">
              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-primary" /> Platform Mix Evolution
              </h3>

              <div className="space-y-4 flex-1 flex flex-col justify-center">
                <MixBar year="YEAR 1" cPct={100} mPct={0} />
                <MixBar year="YEAR 2" cPct={70} mPct={30} />
                <MixBar year="YEAR 5" cPct={39} mPct={61} />
                <MixBar year="YEAR 10" cPct={25} mPct={75} />
              </div>
            </div>

            {/* Key Insight Box */}
            <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 backdrop-blur-md shadow-[0_0_20px_hsl(var(--primary)/0.15)]">
              <p className="text-xs font-medium text-slate-300 leading-snug">
                <strong className="text-white">Mobile</strong> becomes the primary revenue driver by Year 3 in this scenario; <strong className="text-white">console</strong> retains the premium ARPU position.
              </p>
            </div>
          </div>

        </div>

        {/* Bottom: Key Metrics Table */}
        <div className="w-full bg-surface/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl mt-1">
          
          {/* Table Header */}
          <div className="grid grid-cols-5 gap-2 p-3 bg-white/5 border-b border-white/10 items-center">
            <div className="col-span-1"></div>
            <div className="col-span-1 text-center font-black text-slate-400 uppercase tracking-widest text-[10px]">YEAR 1</div>
            <div className="col-span-1 text-center font-black text-slate-400 uppercase tracking-widest text-[10px]">YEAR 2</div>
            <div className="col-span-1 text-center font-black text-slate-400 uppercase tracking-widest text-[10px]">YEAR 5</div>
            <div className="col-span-1 text-center font-black text-emerald-400 uppercase tracking-widest text-[10px] bg-emerald-500/10 py-1 rounded">YEAR 10</div>
          </div>

          {/* Table Body */}
          <div className="flex flex-col divide-y divide-white/5">
            
            {/* Players Section */}
            <div className="p-1.5">
              <MetricRow label="Total Players" y1="1,000" y2="10,000" y5="200,000" y10="1,500,000" isBold />
              <MetricRow label={<span className="flex items-center gap-1 ml-2 text-slate-400"><Gamepad2 className="w-3 h-3"/> Console</span>} y1="1,000" y2="7,000" y5="40,000" y10="200,000" isSub />
              <MetricRow label={<span className="flex items-center gap-1 ml-2 text-slate-400"><Smartphone className="w-3 h-3"/> Mobile</span>} y1="0" y2="3,000" y5="160,000" y10="1,300,000" isSub />
            </div>

            {/* Economics Section */}
            <div className="p-1.5 bg-white/[0.02]">
              <MetricRow 
                label="Rev / Player" 
                subLabel="Driver"
                y1="$55" y1Sub="entry only"
                y2="$45" y2Sub="entry only"
                y5="$140" y5Sub="entry+market+spectator"
                y10="$215" y10Sub="economy at maturity"
              />
              <MetricRow label="Gross Margin*" y1="92%" y2="90%" y5="85%" y10="80%" />
              <MetricRow label="Net Margin" y1="Negative" y2="Negative" y5="-21%" y10="+10%" highlightY10 />
            </div>

            {/* Valuation Section */}
            <div className="p-1.5">
              <MetricRow 
                label="Total Raised" 
                y1="Bootstrap" 
                y2="$1M" y2Sub="(seed + ~$0.75M prior)"
                y5="$5M" y5Sub="(Series A)"
                y10="$35M" y10Sub="(Series B)"
              />
              <MetricRow label="Implied Val." y1="$3–5M pre" y2="$15M post" y5="$150M" y10="$1.0–1.3B" isBold highlightY10 />
            </div>

          </div>
        </div>

        {/* Footnotes */}
        <div className="w-full space-y-1 mt-1 px-2">
          <p className="text-[8px] text-slate-500 leading-tight">
            * Gross margin reflects platform take on entry fees minus direct costs (payments + streaming). Excludes prize pools (which are pass-through), CAC, opex, and compliance.
          </p>
          <p className="text-[8px] text-slate-400 italic leading-tight">
            <strong className="text-slate-300">Sensitivity Note:</strong> Year 5 and Year 10 ARPU growth assumes successful activation of marketplace, spectator, and B2B revenue streams. If only entry-fee revenue activates, Year 10 revenue is approximately 30–40% of the figure shown.
          </p>
        </div>

      </div>
    </section>
  );
}

// --- Helper Components ---

function StackedBar({ year, console, mobile, total, cHeight, mHeight, isMax = false }: { year: string, console: string, mobile: string, total: string, cHeight: string, mHeight: string, isMax?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5 relative z-10 flex-1 group h-full">
      {/* Total Label (Hover) */}
      <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-white text-black text-[10px] font-black px-1.5 py-0.5 rounded shadow-xl whitespace-nowrap z-20">
        Total: {total}
      </div>

      {/* The Bar */}
      <div className="w-full max-w-[40px] h-full flex flex-col justify-end gap-0.5">
        {/* Mobile Segment */}
        <div className={cn(
          "w-full bg-teal-400 rounded-t-sm relative group/m transition-all duration-500 hover:brightness-110",
          mHeight,
          isMax ? "shadow-[0_0_15px_rgba(45,212,191,0.4)]" : ""
        )}>
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/m:opacity-100 transition-opacity">
            <span className="text-[8px] font-black text-black -rotate-90">{mobile}</span>
          </div>
        </div>
        
        {/* Console Segment */}
        <div className={cn(
          "w-full bg-primary rounded-b-sm relative group/c transition-all duration-500 hover:brightness-110",
          cHeight
        )}>
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/c:opacity-100 transition-opacity">
            <span className="text-[8px] font-black text-black -rotate-90">{console}</span>
          </div>
        </div>
      </div>

      {/* Year Label */}
      <div className="text-[8px] md:text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
        {year}
      </div>
    </div>
  );
}

function MixBar({ year, cPct, mPct }: { year: string, cPct: number, mPct: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{year}</span>
        <div className="flex gap-2 text-[9px] font-bold uppercase tracking-widest">
          <span className="text-primary">Con: {cPct}%</span>
          <span className="text-teal-400">Mob: {mPct}%</span>
        </div>
      </div>
      <div className="w-full h-2 bg-surface rounded-full overflow-hidden flex border border-white/5">
        <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${cPct}%` }}></div>
        <div className="h-full bg-teal-400 transition-all duration-1000" style={{ width: `${mPct}%` }}></div>
      </div>
    </div>
  );
}

function MetricRow({ 
  label, subLabel,
  y1, y1Sub,
  y2, y2Sub,
  y5, y5Sub,
  y10, y10Sub,
  isBold = false, 
  isSub = false, 
  highlightY10 = false 
}: { 
  label: React.ReactNode | string, 
  subLabel?: string,
  y1: string, y1Sub?: string,
  y2: string, y2Sub?: string,
  y5: string, y5Sub?: string,
  y10: string, y10Sub?: string,
  isBold?: boolean, 
  isSub?: boolean, 
  highlightY10?: boolean 
}) {
  return (
    <div className="grid grid-cols-5 gap-2 p-1.5 hover:bg-white/5 transition-colors items-center group">
      <div className="col-span-1 flex flex-col justify-center pl-2">
        <span className={cn(
          "text-[10px] md:text-xs",
          isBold ? "font-black text-white uppercase tracking-wider" : "font-medium text-slate-300",
          isSub ? "text-[9px]" : ""
        )}>
          {label}
        </span>
        {subLabel && <span className="text-[8px] text-slate-500 mt-0.5">({subLabel})</span>}
      </div>
      
      <div className="col-span-1 flex flex-col items-center justify-center text-center">
        <span className={cn("text-[10px] md:text-xs", isBold ? "font-black text-white" : "font-medium text-slate-300")}>
          {y1}
        </span>
        {y1Sub && <span className="text-[7px] text-slate-500 leading-tight mt-0.5">{y1Sub}</span>}
      </div>
      
      <div className="col-span-1 flex flex-col items-center justify-center text-center">
        <span className={cn("text-[10px] md:text-xs", isBold ? "font-black text-white" : "font-medium text-slate-300")}>
          {y2}
        </span>
        {y2Sub && <span className="text-[7px] text-slate-500 leading-tight mt-0.5">{y2Sub}</span>}
      </div>
      
      <div className="col-span-1 flex flex-col items-center justify-center text-center">
        <span className={cn("text-[10px] md:text-xs", isBold ? "font-black text-white" : "font-medium text-slate-300")}>
          {y5}
        </span>
        {y5Sub && <span className="text-[7px] text-slate-500 leading-tight mt-0.5">{y5Sub}</span>}
      </div>
      
      <div className="col-span-1 flex flex-col items-center justify-center text-center">
        <div className={cn(
          "text-[10px] md:text-xs flex justify-center items-center gap-1",
          isBold ? "font-black text-white" : "font-medium text-slate-300",
          highlightY10 ? "text-emerald-400 font-black" : ""
        )}>
          {y10} {highlightY10 && <CheckCircle2 className="w-3 h-3 text-emerald-400" strokeWidth={3} />}
        </div>
        {y10Sub && <span className="text-[7px] text-slate-500 leading-tight mt-0.5">{y10Sub}</span>}
      </div>
    </div>
  );
}
