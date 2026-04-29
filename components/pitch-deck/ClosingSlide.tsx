import { 
  Mail, 
  Phone, 
  Globe, 
  Target, 
  Trophy, 
  Rocket,
  Gamepad2,
  Smartphone,
  CheckCircle2
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export function ClosingSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Subtle Geometric Football Pitch Background */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none flex items-center justify-center text-white">
        <svg width="100%" height="100%" viewBox="0 0 1200 800" fill="none" xmlns="http://www.w3.org/2000/svg" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-[1.5]">
          <rect x="100" y="100" width="1000" height="600" stroke="currentColor" strokeWidth="4" />
          <line x1="600" y1="100" x2="600" y2="700" stroke="currentColor" strokeWidth="4" />
          <circle cx="600" cy="400" r="100" stroke="currentColor" strokeWidth="4" />
          <circle cx="600" cy="400" r="4" fill="currentColor" />
          <rect x="100" y="250" width="200" height="300" stroke="currentColor" strokeWidth="4" />
          <rect x="900" y="250" width="200" height="300" stroke="currentColor" strokeWidth="4" />
        </svg>
      </div>

      {/* Radial Gradient overlay for premium feel */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,hsl(var(--primary)/0.1),transparent_70%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        
        {/* Top: Headline & Logo Watermark */}
        <div className="text-center space-y-4 mt-4 relative">
          <div className="absolute left-1/2 -translate-x-1/2 -top-10 opacity-10 pointer-events-none">
            <Logo size="lg" className="scale-[3]" />
          </div>
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-black text-white uppercase tracking-tight leading-[1.1] relative z-10 drop-shadow-2xl">
            This Is Football Culture,<br/>
            Reimagined for <span className="text-primary">65M Gamers</span>
          </h2>
        </div>

        {/* Middle: 3 Key Takeaways */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full my-4 relative z-10">
          
          <TakeawayCard 
            icon={<Target className="w-6 h-6 text-primary" />}
            title="Massive Dual Market"
            content={
              <>
                <div className="text-2xl font-black text-white mb-2">65M TAM</div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-300 bg-black/30 px-2 py-1 rounded border border-white/5"><Gamepad2 className="w-3 h-3 text-primary"/> 15M</span>
                  <span className="flex items-center gap-1 text-xs font-bold text-slate-300 bg-black/30 px-2 py-1 rounded border border-white/5"><Smartphone className="w-3 h-3 text-teal-400"/> 50M</span>
                </div>
                <p className="text-sm text-slate-400 font-medium leading-snug">
                  Console-only platforms miss 80% of emerging market opportunity.
                </p>
              </>
            }
          />

          <TakeawayCard 
            icon={<Trophy className="w-6 h-6 text-primary" />}
            title="Proven Dual-Tier Model"
            content={
              <>
                <ul className="space-y-3 mb-3">
                  <li className="flex items-start gap-2">
                    <Gamepad2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug"><strong className="text-white">Console:</strong> Premium positioning</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Smartphone className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug"><strong className="text-white">Mobile:</strong> Volume + accessibility</span>
                  </li>
                </ul>
                <div className="bg-primary/10 border border-primary/20 p-2 rounded-lg">
                  <p className="text-xs text-primary font-bold leading-snug">
                    Same structure, different economics = market domination.
                  </p>
                </div>
              </>
            }
          />

          <TakeawayCard 
            icon={<Rocket className="w-6 h-6 text-primary" />}
            title="Clear Path to $1B+"
            content={
              <>
                <div className="text-2xl font-black text-emerald-400 mb-2">Year 10: $323M Rev</div>
                <p className="text-sm text-slate-300 font-medium leading-snug mb-3">
                  1.5M players (200k console, 1.3M mobile), 10 games supported.
                </p>
                <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">$1.29B valuation, exit-ready</span>
                </div>
              </>
            }
          />

        </div>

        {/* Center: Vision Statement */}
        <div className="w-full max-w-4xl mx-auto text-center relative z-10 my-4">
          <div className="bg-primary/10 border border-primary/30 rounded-3xl p-8 md:p-10 backdrop-blur-md shadow-[0_0_50px_hsl(var(--primary)/0.15)]">
            <p className="text-xl md:text-2xl lg:text-3xl font-black text-white leading-snug italic">
              &quot;We&apos;re building the infrastructure where football passion finally pays back—whether you&apos;re on console in London or mobile in Lagos. Where every match matters. Where skill gets rewarded. <span className="text-primary">Where gamers become legends.</span>&quot;
            </p>
          </div>
        </div>

        {/* Bottom: Contact & Footer */}
        <div className="w-full flex flex-col items-center gap-8 relative z-10 mt-4">
          
          {/* Contact Info */}
          <div className="flex flex-col items-center text-center gap-4">
            <div>
              <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">[FOUNDER NAME]</h3>
              <p className="text-sm font-bold text-primary uppercase tracking-widest">Founder & CEO</p>
            </div>
            
            <div className="flex flex-wrap items-center justify-center gap-6 text-slate-300">
              <a href="mailto:email@onevonestudios.com" className="flex items-center gap-2 hover:text-white transition-colors">
                <Mail className="w-4 h-4 text-primary" /> <span className="font-medium text-sm md:text-base">[email]</span>
              </a>
              <a href="https://onevonestudios.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white transition-colors">
                <Globe className="w-4 h-4 text-primary" /> <span className="font-medium text-sm md:text-base">onevonestudios.com</span>
              </a>
              <a href="tel:+1234567890" className="flex items-center gap-2 hover:text-white transition-colors">
                <Phone className="w-4 h-4 text-primary" /> <span className="font-medium text-sm md:text-base">[phone]</span>
              </a>
            </div>
            
            <p className="text-lg md:text-xl font-black text-white uppercase tracking-widest mt-2">
              Let&apos;s build the future of competitive gaming—<span className="text-primary">together.</span>
            </p>
          </div>

          {/* Footer Strip */}
          <div className="w-full bg-surface/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-[#02040A] px-3 py-1 rounded font-black uppercase tracking-widest text-xs">Seeking</div>
              <span className="text-sm font-bold text-white">$750k Seed</span>
              <span className="text-slate-600">|</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Launch: Q1 2026 (Console) + Q4 2026 (Mobile)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Target: 1,500 players Year 1</span>
              <span className="text-slate-600">|</span>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Exit: $1B+ valuation by Year 10</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

// --- Helper Components ---

function TakeawayCard({ icon, title, content }: { icon: React.ReactNode, title: string, content: React.ReactNode }) {
  return (
    <div className="bg-surface/40 backdrop-blur-xl border border-primary/30 rounded-3xl p-6 md:p-8 flex flex-col hover:-translate-y-1 transition-transform shadow-[0_0_30px_hsl(var(--primary)/0.05)] hover:shadow-[0_0_30px_hsl(var(--primary)/0.15)]">
      <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
          {icon}
        </div>
        <h3 className="text-sm md:text-base font-black text-primary uppercase tracking-widest leading-tight">
          {title}
        </h3>
      </div>
      <div className="flex-1 flex flex-col">
        {content}
      </div>
    </div>
  );
}
