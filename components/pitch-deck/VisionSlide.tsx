import { 
  CheckCircle2, 
  Trophy, 
  Gamepad2, 
  Smartphone, 
  Globe2, 
  TrendingUp,
  Layers,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

export function VisionSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.08),transparent_60%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(var(--emerald-500)/0.05),transparent_60%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        
        {/* Header */}
        <div className="text-center space-y-4 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Roadmap & Vision
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 text-lg md:text-xl font-bold text-primary uppercase tracking-widest">
            <span>Console First</span>
            <ArrowRight className="w-5 h-5 text-slate-500" />
            <span>Mobile Scale</span>
            <ArrowRight className="w-5 h-5 text-slate-500" />
            <span>Multi-Game</span>
            <ArrowRight className="w-5 h-5 text-slate-500" />
            <span className="text-emerald-400">$250M-$500M Valuation</span>
          </div>
        </div>

        {/* Main Content: Horizontal Timeline */}
        <div className="relative w-full flex-1 flex flex-col justify-center my-8">
          
          {/* The Timeline Line */}
          <div className="absolute top-[40px] left-[10%] right-[10%] h-1.5 bg-gradient-to-r from-primary/20 via-primary to-emerald-500 rounded-full z-0">
            {/* Animated progress glow */}
            <div className="absolute top-0 left-0 h-full w-1/2 bg-white/50 blur-sm rounded-full animate-pulse"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            
            {/* Year 1 */}
            <TimelineColumn 
              year="YEAR 1 (2026)"
              title="Console Proof"
              icon={<Gamepad2 className="w-6 h-6" />}
              color="bg-primary/10 border-primary/30"
              iconColor="bg-primary text-[#02040A] shadow-[0_0_20px_hsl(var(--primary)/0.5)]"
              textColor="text-primary"
              metrics={[
                "1,000 console players",
                "1 game (EAFC)",
                "$54k revenue",
                "4 divisions",
                "Africa only"
              ]}
              success={[
                "Prove product-market fit",
                "70%+ completion rate",
                "Payment infrastructure"
              ]}
            />

            {/* Year 2 */}
            <TimelineColumn 
              year="YEAR 2 (2027)"
              title="Mobile + Multi-Game"
              icon={<Smartphone className="w-6 h-6" />}
              color="bg-teal-500/10 border-teal-500/30"
              iconColor="bg-teal-400 text-[#02040A] shadow-[0_0_20px_rgba(45,212,191,0.5)]"
              textColor="text-teal-400"
              metrics={[
                "7,000 console players",
                "3,000 mobile players",
                "2 games (FC + NBA 2K)",
                "$700k revenue",
                "Mobile leagues launched"
              ]}
              success={[
                "Validate mobile model",
                "Multi-game proven",
                "Spectator features live"
              ]}
              delay="delay-100"
            />

            {/* Year 5 */}
            <TimelineColumn 
              year="YEAR 5 (2030)"
              title="Platform Scale"
              icon={<Layers className="w-6 h-6" />}
              color="bg-emerald-500/10 border-emerald-500/30"
              iconColor="bg-emerald-400 text-[#02040A] shadow-[0_0_20px_rgba(52,211,153,0.5)]"
              textColor="text-emerald-400"
              metrics={[
                "40,000 console players",
                "160,000 mobile players",
                "5 games (FC, 2K, Madden, F1, UFC)",
                "$28M revenue",
                "Full spectator economy",
                "B2B licensing active"
              ]}
              success={[
                "3 continents",
                "Path to profitability clear"
              ]}
              delay="delay-200"
            />

            {/* Year 10 */}
            <TimelineColumn 
              year="YEAR 10 (2035)"
              title="Market Leader"
              icon={<Trophy className="w-6 h-6" />}
              color="bg-amber-400/10 border-amber-400/30"
              iconColor="bg-amber-400 text-[#02040A] shadow-[0_0_20px_rgba(251,191,36,0.5)]"
              textColor="text-amber-400"
              metrics={[
                "200,000 console players",
                "1,300,000 mobile players",
                "10 games across sports",
                "$323M revenue",
                "Profitable (10% margin)",
                "$250M-$500M valuation"
              ]}
              success={[
                "Global market leader",
                "Exit-ready metrics"
              ]}
              delay="delay-300"
            />

          </div>
        </div>

        {/* Bottom: Vision Statement */}
        <div className="w-full max-w-5xl mx-auto">
          <div className="bg-gradient-to-r from-primary/20 via-emerald-500/20 to-primary/20 border border-white/20 rounded-3xl p-8 md:p-10 backdrop-blur-xl shadow-[0_0_50px_hsl(var(--primary)/0.15)] relative overflow-hidden text-center">
            <Globe2 className="absolute -left-10 -top-10 w-40 h-40 text-primary/10 rotate-45 pointer-events-none" />
            <TrendingUp className="absolute -right-10 -bottom-10 w-40 h-40 text-emerald-500/10 pointer-events-none" />
            
            <p className="text-xl md:text-3xl lg:text-4xl font-black text-white uppercase tracking-wider leading-snug italic relative z-10 drop-shadow-lg">
              &quot;Become the <span className="text-primary">operating system</span> for competitive gaming 
              in emerging markets—powered by <span className="text-teal-400">mobile scale</span>, 
              validated by <span className="text-emerald-400">console premium positioning</span>.&quot;
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

// --- Helper Components ---

function TimelineColumn({ 
  year, title, icon, color, iconColor, textColor, metrics, success, delay = "" 
}: { 
  year: string; title: string; icon: React.ReactNode; color: string; iconColor: string; textColor: string; metrics: string[]; success: string[]; delay?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center group", delay)}>
      
      {/* Timeline Node */}
      <div className="relative mb-8 z-20">
        <div className={cn("w-20 h-20 rounded-full flex items-center justify-center border-[6px] border-[#02040A] transition-transform duration-500 group-hover:scale-110", iconColor)}>
          {icon}
        </div>
      </div>

      {/* Card Content */}
      <div className={cn(
        "w-full bg-surface/40 backdrop-blur-md border rounded-3xl p-6 flex flex-col h-full transition-all duration-300 hover:-translate-y-2",
        color
      )}>
        <div className="text-center mb-6 border-b border-white/10 pb-4">
          <h4 className={cn("text-lg md:text-xl font-black uppercase tracking-wider mb-1", textColor)}>
            {year}
          </h4>
          <span className="text-sm font-bold text-white uppercase tracking-widest">{title}</span>
        </div>

        <ul className="space-y-3 mb-6 flex-1">
          {metrics.map((metric, i) => (
            <li key={i} className="flex items-start gap-2 text-sm font-medium text-slate-300 leading-snug">
              <div className={cn("w-1.5 h-1.5 rounded-full mt-1.5 shrink-0", textColor.replace('text-', 'bg-'))}></div>
              {metric}
            </li>
          ))}
        </ul>

        <div className="space-y-2 pt-4 border-t border-white/10 mt-auto">
          {success.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-xs font-bold text-white uppercase tracking-widest leading-snug">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              {item}
            </li>
          ))}
        </div>
      </div>

    </div>
  );
}
