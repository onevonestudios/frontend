import { 
  Briefcase, 
  GraduationCap, 
  Trophy, 
  Plus, 
  Code2, 
  Users, 
  Linkedin,
  Target,
  Handshake
} from "lucide-react";
import { cn } from "@/lib/utils";

export function TeamSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-8">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-6 md:px-8 flex flex-col h-full justify-between gap-6">
        
        {/* Header */}
        <div className="text-center space-y-2 mt-2">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Founder-Led.
          </h2>
          <p className="text-lg md:text-xl font-bold text-primary uppercase tracking-widest">
            Hiring for Execution.
          </p>
        </div>

        {/* Main Content: 2x2 Grid */}
        <div className="flex flex-col gap-4 flex-1 mt-2">
          
          {/* Top Row: Founders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FounderCard 
              initials="CN"
              name="Chidi Nkwocha"
              role="Co-founder & CEO"
              theme="primary"
              linkedin="https://www.linkedin.com/in/chidi-nkwocha/"
              bullets={[
                { icon: <Briefcase className="w-4 h-4" />, text: "Three-time CTO with a track record of building and scaling technology teams and products." },
                { icon: <Trophy className="w-4 h-4" />, text: "Founding Engineer at 54gene, contributing to its growth to a $170M Series B valuation." },
                { icon: <Code2 className="w-4 h-4" />, text: "Co-founder with end-to-end experience from concept to execution." },
                { icon: <GraduationCap className="w-4 h-4" />, text: "MBA with a specialization in Advanced AI and the Future of Automation." }
              ]}
            />
            <FounderCard 
              initials="CON"
              name="Christopher Okokon Ntuk"
              role="Co-founder & CTO"
              theme="blue"
              linkedin="https://www.linkedin.com/in/chidi-nkwocha/"
              bullets={[
                { icon: <Briefcase className="w-4 h-4" />, text: "Three-time CTO with a track record of building and scaling technology teams and products." },
                { icon: <Trophy className="w-4 h-4" />, text: "Founding Engineer at 54gene, contributing to its growth to a $170M Series B valuation." },
                { icon: <Code2 className="w-4 h-4" />, text: "Co-founder with end-to-end experience from concept to execution." },
                { icon: <GraduationCap className="w-4 h-4" />, text: "MBA with a specialization in Advanced AI and the Future of Automation." }
              ]}
            />
          </div>

          {/* Bottom Row: Advisory & Hires */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* Advisory Targets */}
            <div className="bg-surface/30 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col relative overflow-hidden shadow-xl">
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-accent-purple/10 blur-[50px] rounded-full pointer-events-none"></div>
              
              <div className="flex items-center gap-3 mb-5 relative z-10 border-b border-white/5 pb-4">
                <div className="w-10 h-10 rounded-xl bg-accent-purple/20 flex items-center justify-center text-accent-purple border border-accent-purple/30 shadow-[0_0_15px_hsl(var(--accent-purple)/0.2)]">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Advisory Targets</h3>
              </div>
              
              <div className="grid grid-cols-1 gap-3 relative z-10 flex-1">
                <TargetRow 
                  title="Esports / Publisher Operator"
                  desc="Former senior operator focused on player operations, integrity, or tournament governance."
                />
                <TargetRow 
                  title="Payments / Wallet Expert"
                  desc="Experience in emerging markets, cross-border payouts, fraud prevention, or compliance."
                />
                <TargetRow 
                  title="Community / Growth Lead"
                  desc="Creator with reach across African and/or Southeast Asian football gaming audiences."
                />
              </div>
            </div>

            {/* Immediate Hires */}
            <div className="bg-surface/30 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col relative overflow-hidden shadow-xl">
              <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-emerald-500/10 blur-[50px] rounded-full pointer-events-none"></div>
              
              <div className="flex items-center gap-3 mb-5 relative z-10 border-b border-white/5 pb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(52,211,153,0.2)]">
                  <Plus className="w-5 h-5" strokeWidth={3} />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Immediate Hires <span className="text-xs text-slate-400">(Post-Funding)</span></h3>
              </div>
              
              <div className="grid grid-cols-1 gap-3 relative z-10 flex-1">
                <HireRow 
                  icon={<Code2 className="w-4 h-4 text-emerald-400" />}
                  role="CTO / VP Engineering"
                  desc="Owns platform architecture, streaming verification, wallet security, and technical hiring."
                />
                <HireRow 
                  icon={<Users className="w-4 h-4 text-emerald-400" />}
                  role="Operations Lead"
                  desc="Owns season operations, dispute resolution, player support, and tournament integrity."
                />
                <HireRow 
                  icon={<Handshake className="w-4 h-4 text-emerald-400" />}
                  role="Partnerships Lead"
                  desc="Owns sponsor pipeline, brand partnerships, and B2B commercial deals."
                />
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function FounderCard({ 
  initials, name, role, theme, linkedin, bullets 
}: { 
  initials: string; name: string; role: string; theme: 'primary' | 'blue'; linkedin: string; bullets: {icon: React.ReactNode, text: string}[] 
}) {
  const isPrimary = theme === 'primary';
  const colorClass = isPrimary ? "text-primary" : "text-blue-400";
  const bgClass = isPrimary ? "bg-primary/20 border-primary/30" : "bg-blue-500/20 border-blue-500/30";
  const glowClass = isPrimary ? "shadow-[0_0_20px_hsl(var(--primary)/0.2)]" : "shadow-[0_0_20px_rgba(59,130,246,0.2)]";
  const hoverBorder = isPrimary ? "hover:border-primary/50" : "hover:border-blue-500/50";
  const blobClass = isPrimary ? "bg-primary/10" : "bg-blue-500/10";

  return (
    <div className={cn(
      "bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 relative overflow-hidden group transition-all duration-500 shadow-xl flex flex-col",
      hoverBorder
    )}>
      {/* Subtle Glow Blob */}
      <div className={cn("absolute -top-20 -right-20 w-40 h-40 blur-[50px] rounded-full opacity-30 group-hover:opacity-60 transition-opacity pointer-events-none", blobClass)}></div>

      {/* Header */}
      <div className="flex items-center gap-4 mb-5 border-b border-white/5 pb-5 relative z-10">
        <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shrink-0", bgClass, glowClass)}>
          <span className={cn("text-2xl font-black uppercase tracking-widest", colorClass)}>{initials}</span>
        </div>
        <div>
          <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider leading-tight">{name}</h3>
          <p className={cn("text-xs font-bold uppercase tracking-widest mt-1", colorClass)}>{role}</p>
        </div>
        <a 
          href={linkedin} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="ml-auto w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#0A66C2] hover:text-white transition-colors text-slate-400 shrink-0 border border-white/10 hover:border-[#0A66C2]"
        >
          <Linkedin className="w-4 h-4" />
        </a>
      </div>

      {/* Bullets */}
      <div className="grid grid-cols-1 gap-3 relative z-10 flex-1">
        {bullets.map((bullet, i) => (
          <div key={i} className="flex items-start gap-3 group/bullet">
            <div className={cn(
              "mt-0.5 p-1.5 rounded-lg bg-white/5 text-slate-400 transition-colors border border-white/5",
              isPrimary ? "group-hover/bullet:text-primary group-hover/bullet:bg-primary/10 group-hover/bullet:border-primary/20" : "group-hover/bullet:text-blue-400 group-hover/bullet:bg-blue-500/10 group-hover/bullet:border-blue-500/20"
            )}>
              {bullet.icon}
            </div>
            <p className="text-xs text-slate-300 font-medium leading-relaxed pt-0.5">{bullet.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TargetRow({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex items-start gap-4 p-3 rounded-xl bg-black/20 border border-white/5 hover:bg-white/5 transition-colors">
      <div className="w-8 h-8 rounded-full bg-accent-purple/10 border border-accent-purple/30 flex items-center justify-center shrink-0 mt-0.5">
        <Target className="w-4 h-4 text-accent-purple" />
      </div>
      <div>
        <div className="text-xs font-black text-white uppercase tracking-wider mb-1">{title}</div>
        <p className="text-[10px] text-slate-400 font-medium leading-snug">{desc}</p>
      </div>
    </div>
  );
}

function HireRow({ icon, role, desc }: { icon: React.ReactNode; role: string; desc: string }) {
  return (
    <div className="flex items-start gap-4 p-3 rounded-xl bg-black/20 border border-white/5 hover:bg-white/5 transition-colors group">
      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div>
        <h5 className="font-black text-white uppercase tracking-wider text-xs mb-1">{role}</h5>
        <p className="text-[10px] text-slate-400 font-medium leading-snug">{desc}</p>
      </div>
    </div>
  );
}
