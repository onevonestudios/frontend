import { 
  Users, 
  Code2, 
  Megaphone, 
  Briefcase, 
  CheckCircle2, 
  CalendarClock,
  ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils";

export function TheAskSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.05),transparent_60%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(var(--emerald-500)/0.05),transparent_60%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        {/* Header */}
        <div className="text-center space-y-4 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            The Ask
          </h2>
          <p className="text-xl md:text-2xl font-bold text-primary uppercase tracking-widest">
            Raising <span className="text-white">$500k - $1M</span> Seed Round
          </p>
        </div>

        {/* Main Content: Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch flex-1 my-4">
          
          {/* LEFT: Use of Funds (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-6 h-full">
            <h3 className="text-xl font-black text-white uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-3">
              <div className="w-2 h-6 bg-primary rounded-full"></div>
              Use of Funds
            </h3>

            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex-1 flex flex-col gap-8 shadow-2xl">
              {/* Visual Allocation Bar */}
              <div className="w-full h-8 rounded-full overflow-hidden flex shadow-inner border border-white/5">
                <div className="h-full bg-primary w-[40%] relative group">
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-black/70 opacity-0 group-hover:opacity-100 transition-opacity">40%</span>
                </div>
                <div className="h-full bg-blue-500 w-[30%] relative group">
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-white/90 opacity-0 group-hover:opacity-100 transition-opacity">30%</span>
                </div>
                <div className="h-full bg-emerald-500 w-[20%] relative group">
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-black/70 opacity-0 group-hover:opacity-100 transition-opacity">20%</span>
                </div>
                <div className="h-full bg-slate-500 w-[10%] relative group">
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-white/90 opacity-0 group-hover:opacity-100 transition-opacity">10%</span>
                </div>
              </div>

              {/* Allocation Details */}
              <div className="grid grid-cols-1 gap-4 flex-1">
                <AllocationRow 
                  title="Team" 
                  percent="40%" 
                  amount="$300k" 
                  desc="Hire Operations Lead, Community Manager & Partnerships Lead"
                  icon={<Users className="w-5 h-5 text-primary" />}
                  color="bg-primary/20 border-primary/30"
                  textColor="text-primary"
                />
                <AllocationRow 
                  title="Marketing" 
                  percent="30%" 
                  amount="$200k" 
                  desc="Influencer partnerships, player acquisition, content"
                  icon={<Megaphone className="w-5 h-5 text-blue-400" />}
                  color="bg-blue-500/20 border-blue-500/30"
                  textColor="text-blue-400"
                />
                <AllocationRow 
                  title="Product" 
                  percent="20%" 
                  amount="$150k" 
                  desc="Complete platform build, multi-game infrastructure"
                  icon={<Code2 className="w-5 h-5 text-emerald-400" />}
                  color="bg-emerald-500/20 border-emerald-500/30"
                  textColor="text-emerald-400"
                />
                <AllocationRow 
                  title="Operations" 
                  percent="10%" 
                  amount="$100k" 
                  desc="Legal, compliance, payment infrastructure"
                  icon={<Briefcase className="w-5 h-5 text-slate-400" />}
                  color="bg-slate-500/20 border-slate-500/30"
                  textColor="text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* RIGHT: What This Unlocks (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-6 h-full">
            <h3 className="text-xl font-black text-white uppercase tracking-widest border-b border-white/10 pb-4 flex items-center gap-3">
              <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
              What This Unlocks
            </h3>

            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex-1 flex flex-col gap-6 shadow-2xl relative overflow-hidden">
              {/* Glow */}
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none"></div>

              {/* Milestones List */}
              <div className="space-y-4 relative z-10">
                <UnlockRow 
                  title="Season 1 Launch"
                  desc="100-200 players, prove model"
                />
                <UnlockRow 
                  title="Year 1 Target"
                  desc="1,000 players, $54k revenue"
                />
                <UnlockRow 
                  title="Year 2 Setup"
                  desc="Multi-game expansion (NBA 2K)"
                />
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-start gap-4 mt-2 shadow-[0_0_20px_hsl(var(--emerald-500)/0.1)]">
                  <div className="mt-1 bg-emerald-500/20 p-2 rounded-lg">
                    <CalendarClock className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-emerald-400 uppercase tracking-wider">18-24 Month Runway</h4>
                    <p className="text-sm font-medium text-emerald-400/80">Achieve Series A metrics</p>
                  </div>
                </div>
              </div>

              {/* Deal Terms Box */}
              <div className="mt-auto pt-6 border-t border-white/10 relative z-10">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/30 border border-white/5 rounded-xl p-4">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Pre-Money Valuation</div>
                    <div className="text-2xl font-black text-white">$1-2M</div>
                  </div>
                  <div className="bg-primary/10 border border-primary/30 rounded-xl p-4">
                    <div className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Target Close</div>
                    <div className="text-2xl font-black text-white">Q3 2026</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="w-full max-w-4xl mx-auto text-center mt-4">
          <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider mb-2">
            Let&apos;s discuss how you can be part of this.
          </h3>
          <a 
            href="mailto:founders@onevonestudios.com" 
            className="inline-flex items-center gap-2 text-primary font-bold hover:text-white transition-colors"
          >
            founders@onevonestudios.com <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function AllocationRow({ 
  title, 
  percent, 
  amount, 
  desc, 
  icon, 
  color, 
  textColor 
}: {
  title: string;
  percent: string;
  amount: string;
  desc: string;
  icon: React.ReactNode;
  color: string;
  textColor: string;
}) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", color)}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-black text-white uppercase tracking-wider">{title}</h4>
          <div className="flex items-center gap-2">
            <span className={cn("text-sm font-black", textColor)}>{percent}</span>
            <span className="text-sm font-bold text-slate-400">({amount})</span>
          </div>
        </div>
        <p className="text-xs text-slate-400 font-medium leading-snug">{desc}</p>
      </div>
    </div>
  );
}

function UnlockRow({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="mt-1">
        <CheckCircle2 className="w-6 h-6 text-emerald-500/50" strokeWidth={2.5} />
      </div>
      <div>
        <h4 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
          {title}
        </h4>
        <p className="text-sm text-slate-300 font-medium">{desc}</p>
      </div>
    </div>
  );
}
