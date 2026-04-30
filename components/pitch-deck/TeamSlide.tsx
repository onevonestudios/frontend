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

export function TeamSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        {/* Header */}
        <div className="text-center space-y-4 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Founder-Led.
          </h2>
          <p className="text-xl md:text-2xl font-bold text-primary uppercase tracking-widest">
            Hiring for Execution.
          </p>
        </div>

        {/* Main Content */}
        <div className="flex flex-col gap-6 flex-1 my-4">
          
          {/* Top: Founder Section */}
          <div className="bg-gradient-to-r from-primary/20 via-primary/5 to-transparent border border-primary/30 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-[0_10px_40px_hsl(var(--primary)/0.15)]">
            <div className="absolute top-0 left-0 w-2 h-full bg-primary"></div>
            
            <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
              {/* Founder Avatar */}
              <div className="w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-surface border-2 border-primary/50 flex items-center justify-center shrink-0 overflow-hidden shadow-xl relative group">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="text-4xl font-black text-primary/50 uppercase tracking-widest">CN</div>
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-end gap-3 md:gap-6 mb-4">
                  <div>
                    <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-wider">Chidi Nkwocha</h3>
                    <div className="text-lg font-bold text-primary uppercase tracking-widest mt-1">Co-founder & CEO</div>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-2 pb-1">
                    <a href="https://www.linkedin.com/in/chidi-nkwocha/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#0A66C2] hover:text-white transition-colors text-slate-400">
                      <Linkedin className="w-4 h-4" />
                    </a>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="flex items-start gap-3">
                    <Briefcase className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">Three-time CTO with a track record of building and scaling technology teams and products.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Trophy className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">Founding Engineer at 54gene, contributing to its growth to a $170M Series B valuation.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Code2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">Co-founder with end-to-end experience from concept to execution.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <GraduationCap className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">MBA with a specialization in Advanced AI and the Future of Automation.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Top: Co-Founder Section */}
          <div className="bg-gradient-to-r from-primary/20 via-primary/5 to-transparent border border-primary/30 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-[0_10px_40px_hsl(var(--primary)/0.15)]">
            <div className="absolute top-0 left-0 w-2 h-full bg-primary"></div>
            
            <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
              {/* Founder Avatar */}
              <div className="w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-surface border-2 border-primary/50 flex items-center justify-center shrink-0 overflow-hidden shadow-xl relative group">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="text-4xl font-black text-primary/50 uppercase tracking-widest">CON</div>
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-end gap-3 md:gap-6 mb-4">
                  <div>
                    <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-wider">Christopher Okokon Ntuk</h3>
                    <div className="text-lg font-bold text-primary uppercase tracking-widest mt-1">Co-founder & CTO</div>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-2 pb-1">
                    <a href="https://www.linkedin.com/in/chidi-nkwocha/" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#0A66C2] hover:text-white transition-colors text-slate-400">
                      <Linkedin className="w-4 h-4" />
                    </a>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="flex items-start gap-3">
                    <Briefcase className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">Three-time CTO with a track record of building and scaling technology teams and products.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Trophy className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">Founding Engineer at 54gene, contributing to its growth to a $170M Series B valuation.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Code2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">Co-founder with end-to-end experience from concept to execution.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <GraduationCap className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-300 font-medium leading-snug">MBA with a specialization in Advanced AI and the Future of Automation.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bottom-left: Advisors */}
            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col gap-4">
              <h4 className="text-lg font-black text-white uppercase tracking-widest border-b border-white/10 pb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-accent-purple" />
                Advisory Targets
              </h4>
              
              <div className="flex flex-col gap-3">
                <AdvisorTargetRow 
                  title="Esports / Publisher Operator"
                  desc="Former senior operator focused on player operations, integrity, or tournament governance."
                />
                <AdvisorTargetRow 
                  title="Payments / Wallet Expert"
                  desc="Experience in emerging markets, cross-border payouts, fraud prevention, or compliance."
                />
                <AdvisorTargetRow 
                  title="Community / Growth Lead"
                  desc="Creator with reach across African and/or Southeast Asian football gaming audiences."
                />
              </div>
            </div>

            {/* Bottom-right: Immediate Hires */}
            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col gap-4">
              <h4 className="text-lg font-black text-white uppercase tracking-widest border-b border-white/10 pb-3 flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-400" strokeWidth={3} />
                Immediate Hires (Post-Funding)
              </h4>
              
              <div className="grid grid-cols-1 gap-3">
                <HireRow 
                  icon={<Code2 className="w-5 h-5 text-blue-400" />}
                  role="CTO"
                  desc="Owns platform architecture, streaming verification, wallet security, and technical hiring."
                />
                <HireRow 
                  icon={<Users className="w-5 h-5 text-blue-400" />}
                  role="Operations Lead"
                  desc="Owns season operations, dispute resolution, player support, and tournament integrity."
                />
                <HireRow 
                  icon={<Handshake className="w-5 h-5 text-blue-400" />}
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

function AdvisorTargetRow({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex items-start gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
      <div className="w-8 h-8 rounded-full bg-accent-purple/10 border border-accent-purple/30 flex items-center justify-center shrink-0 mt-0.5">
        <Target className="w-4 h-4 text-accent-purple" />
      </div>
      <div>
        <div className="text-sm font-black text-white uppercase tracking-wider mb-1">{title}</div>
        <p className="text-xs text-slate-400 font-medium leading-snug">{desc}</p>
      </div>
    </div>
  );
}

function HireRow({ icon, role, desc }: { icon: React.ReactNode; role: string; desc: string }) {
  return (
    <div className="flex items-start gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group">
      <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center shrink-0 relative overflow-hidden mt-0.5">
        {icon}
      </div>
      <div>
        <h5 className="font-black text-white uppercase tracking-wider text-sm mb-1">{role}</h5>
        <p className="text-xs text-slate-400 font-medium leading-snug">{desc}</p>
      </div>
    </div>
  );
}
