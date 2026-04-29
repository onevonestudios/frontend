import { 
  CheckCircle2,
  Gamepad2,
  Smartphone,
  TrendingUp,
  PieChart
} from "lucide-react";
import { cn } from "@/lib/utils";

export function FinancialsSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--emerald-500)/0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--primary)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        
        {/* Header */}
        <div className="text-center space-y-4 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Mobile Drives Volume. <br className="hidden md:block"/>Console Drives Premium.
          </h2>
          <p className="text-xl md:text-2xl font-bold text-emerald-400 uppercase tracking-widest">
            Together: $323M Revenue by Year 10.
          </p>
        </div>

        {/* Top Section: Stacked Bar Chart & Platform Mix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full flex-1 mt-4">
          
          {/* LEFT: Stacked Bar Chart (7 cols) */}
          <div className="lg:col-span-7 bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col relative overflow-hidden shadow-2xl">
            <h3 className="text-lg font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" /> Revenue Growth
            </h3>

            {/* Chart Area */}
            <div className="flex-1 flex items-end justify-between gap-2 md:gap-6 relative mt-12 pb-8">
              
              {/* Y-Axis Lines */}
              <div className="absolute inset-0 z-0 flex flex-col justify-between pb-8 pointer-events-none opacity-20">
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white border-dashed"></div>
                <div className="w-full border-b border-white"></div>
              </div>

              {/* Bars */}
              <StackedBar year="YEAR 1" console="$55k" mobile="$0" total="$55k" cHeight="h-[5%]" mHeight="h-[0%]" />
              <StackedBar year="YEAR 2" console="$315k" mobile="$135k" total="$450k" cHeight="h-[15%]" mHeight="h-[5%]" />
              <StackedBar year="YEAR 3" console="$1.8M" mobile="$1.4M" total="$3.2M" cHeight="h-[30%]" mHeight="h-[20%]" />
              <StackedBar year="YEAR 5" console="$10.8M" mobile="$17.2M" total="$28M" cHeight="h-[45%]" mHeight="h-[65%]" />
              <StackedBar year="YEAR 10" console="$81M" mobile="$242M" total="$323M" cHeight="h-[60%]" mHeight="h-[100%]" isMax />
            </div>

            {/* Legend */}
            <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-primary"></div>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Console Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-teal-400"></div>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Mobile Revenue</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Platform Mix Evolution (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex-1 flex flex-col shadow-2xl">
              <h3 className="text-lg font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-primary" /> Platform Mix Evolution
              </h3>

              <div className="space-y-6 flex-1 flex flex-col justify-center">
                <MixBar year="YEAR 1" cPct={100} mPct={0} />
                <MixBar year="YEAR 2" cPct={70} mPct={30} />
                <MixBar year="YEAR 5" cPct={39} mPct={61} />
                <MixBar year="YEAR 10" cPct={25} mPct={75} />
              </div>
            </div>

            {/* Key Insight Box */}
            <div className="bg-primary/10 border border-primary/30 rounded-2xl p-5 backdrop-blur-md shadow-[0_0_30px_hsl(var(--primary)/0.15)]">
              <p className="text-sm md:text-base font-medium text-slate-300 leading-snug">
                <strong className="text-white">Mobile</strong> becomes the primary revenue driver by Year 3, but <strong className="text-white">Console</strong> provides premium positioning and margins.
              </p>
            </div>
          </div>

        </div>

        {/* Bottom: Key Metrics Table */}
        <div className="w-full bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl mt-2">
          
          {/* Table Header */}
          <div className="grid grid-cols-5 gap-4 p-5 bg-white/5 border-b border-white/10">
            <div className="col-span-1"></div>
            <div className="col-span-1 text-center font-black text-slate-400 uppercase tracking-widest">YEAR 1</div>
            <div className="col-span-1 text-center font-black text-slate-400 uppercase tracking-widest">YEAR 2</div>
            <div className="col-span-1 text-center font-black text-slate-400 uppercase tracking-widest">YEAR 5</div>
            <div className="col-span-1 text-center font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/10 py-1 rounded">YEAR 10</div>
          </div>

          {/* Table Body */}
          <div className="flex flex-col divide-y divide-white/5">
            
            {/* Players Section */}
            <div className="p-2">
              <MetricRow label="Total Players" y1="1,000" y2="10,000" y5="200,000" y10="1,500,000" isBold />
              <MetricRow label={<span className="flex items-center gap-1.5 ml-4 text-slate-400"><Gamepad2 className="w-3 h-3"/> Console</span>} y1="1,000" y2="7,000" y5="40,000" y10="200,000" isSub />
              <MetricRow label={<span className="flex items-center gap-1.5 ml-4 text-slate-400"><Smartphone className="w-3 h-3"/> Mobile</span>} y1="0" y2="3,000" y5="160,000" y10="1,300,000" isSub />
            </div>

            {/* Economics Section */}
            <div className="p-2 bg-white/[0.02]">
              <MetricRow label="Revenue/Player" y1="$55" y2="$45" y5="$140" y10="$215" />
              <MetricRow label="Gross Margin" y1="92%" y2="90%" y5="85%" y10="80%" />
              <MetricRow label="Net Margin" y1="Negative" y2="Negative" y5="-21%" y10="+10%" highlightY10 />
            </div>

            {/* Valuation Section */}
            <div className="p-2">
              <MetricRow label="Total Raised" y1="Bootstrap" y2="$1M" y5="$5M" y10="$35M" />
              <MetricRow label="Valuation" y1="$3M" y2="$15M" y5="$150M" y10="$1.29B" isBold highlightY10 />
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}

// --- Helper Components ---

function StackedBar({ year, console, mobile, total, cHeight, mHeight, isMax = false }: { year: string, console: string, mobile: string, total: string, cHeight: string, mHeight: string, isMax?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 relative z-10 flex-1 group">
      {/* Total Label (Hover) */}
      <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-white text-black text-xs font-black px-2 py-1 rounded shadow-xl whitespace-nowrap z-20">
        Total: {total}
      </div>

      {/* The Bar */}
      <div className="w-full max-w-[60px] h-[250px] md:h-[300px] flex flex-col justify-end gap-1">
        {/* Mobile Segment */}
        <div className={cn(
          "w-full bg-teal-400 rounded-t-md relative group/m transition-all duration-500 hover:brightness-110",
          mHeight,
          isMax ? "shadow-[0_0_20px_rgba(45,212,191,0.4)]" : ""
        )}>
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/m:opacity-100 transition-opacity">
            <span className="text-[10px] font-black text-black -rotate-90">{mobile}</span>
          </div>
        </div>
        
        {/* Console Segment */}
        <div className={cn(
          "w-full bg-primary rounded-b-md relative group/c transition-all duration-500 hover:brightness-110",
          cHeight
        )}>
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/c:opacity-100 transition-opacity">
            <span className="text-[10px] font-black text-black -rotate-90">{console}</span>
          </div>
        </div>
      </div>

      {/* Year Label */}
      <div className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
        {year}
      </div>
    </div>
  );
}

function MixBar({ year, cPct, mPct }: { year: string, cPct: number, mPct: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">{year}</span>
        <div className="flex gap-3 text-[10px] font-bold uppercase tracking-widest">
          <span className="text-primary">Con: {cPct}%</span>
          <span className="text-teal-400">Mob: {mPct}%</span>
        </div>
      </div>
      <div className="w-full h-3 bg-surface rounded-full overflow-hidden flex border border-white/5">
        <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${cPct}%` }}></div>
        <div className="h-full bg-teal-400 transition-all duration-1000" style={{ width: `${mPct}%` }}></div>
      </div>
    </div>
  );
}

function MetricRow({ label, y1, y2, y5, y10, isBold = false, isSub = false, highlightY10 = false }: { label: React.ReactNode | string, y1: string, y2: string, y5: string, y10: string, isBold?: boolean, isSub?: boolean, highlightY10?: boolean }) {
  return (
    <div className="grid grid-cols-5 gap-4 p-2 md:p-3 hover:bg-white/5 transition-colors items-center group">
      <div className={cn(
        "col-span-1 text-xs md:text-sm",
        isBold ? "font-black text-white uppercase tracking-wider" : "font-medium text-slate-300",
        isSub ? "text-xs" : ""
      )}>
        {label}
      </div>
      
      <div className={cn("col-span-1 text-center text-sm md:text-base", isBold ? "font-black text-white" : "font-medium text-slate-300")}>
        {y1}
      </div>
      
      <div className={cn("col-span-1 text-center text-sm md:text-base", isBold ? "font-black text-white" : "font-medium text-slate-300")}>
        {y2}
      </div>
      
      <div className={cn("col-span-1 text-center text-sm md:text-base", isBold ? "font-black text-white" : "font-medium text-slate-300")}>
        {y5}
      </div>
      
      <div className={cn(
        "col-span-1 text-center text-sm md:text-base flex justify-center items-center gap-1.5",
        isBold ? "font-black text-white" : "font-medium text-slate-300",
        highlightY10 ? "text-emerald-400 font-black" : ""
      )}>
        {y10} {highlightY10 && <CheckCircle2 className="w-4 h-4 text-emerald-400" strokeWidth={3} />}
      </div>
    </div>
  );
}
