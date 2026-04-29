import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Trophy, 
  Plus, 
  Code2, 
  Users, 
  MessageSquare,
  Linkedin,
  Twitter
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
            Building the Right Team.
          </p>
        </div>

        {/* Main Content */}
        <div className="flex flex-col gap-8 flex-1 my-4">
          
          {/* Top: Founder Section */}
          <div className="bg-gradient-to-r from-primary/20 via-primary/5 to-transparent border border-primary/30 rounded-3xl p-8 md:p-10 relative overflow-hidden shadow-[0_10px_40px_hsl(var(--primary)/0.15)]">
            <div className="absolute top-0 left-0 w-2 h-full bg-primary"></div>
            
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
              {/* Founder Avatar Placeholder */}
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-surface border-2 border-primary/50 flex items-center justify-center shrink-0 overflow-hidden shadow-xl relative group">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <User className="w-16 h-16 text-primary/50" />
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-end gap-3 md:gap-6 mb-4">
                  <div>
                    <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-wider">Chidi</h3>
                    <div className="text-lg font-bold text-primary uppercase tracking-widest mt-1">Founder & CEO</div>
                  </div>
                  <div className="flex items-center justify-center md:justify-start gap-2 pb-1">
                    <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary/20 hover:text-primary transition-colors text-slate-400">
                      <Linkedin className="w-4 h-4" />
                    </a>
                    <a href="#" className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary/20 hover:text-primary transition-colors text-slate-400">
                      <Twitter className="w-4 h-4" />
                    </a>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div className="flex items-start gap-3">
                    <Briefcase className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm md:text-base text-slate-300 font-medium">Deep background in gaming, esports, and scalable platform architecture.</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Trophy className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm md:text-base text-slate-300 font-medium">Successfully built and scaled community-driven products.</span>
                  </div>
                  <div className="flex items-start gap-3 md:col-span-2">
                    <GraduationCap className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-sm md:text-base text-slate-300 font-medium">Uniquely positioned to bridge the gap between traditional football structures and competitive gaming.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Middle: Advisors */}
            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col gap-6">
              <h4 className="text-lg font-black text-white uppercase tracking-widest border-b border-white/10 pb-3 flex items-center gap-2">
                <div className="w-1.5 h-5 bg-accent-purple rounded-full"></div>
                Advisors & Partners
              </h4>
              
              <div className="flex flex-col gap-4">
                <AdvisorRow 
                  name="[Advisor Name]"
                  title="Former EA Sports Executive"
                  desc="Deep expertise in sports gaming ecosystems and publisher relations."
                />
                <AdvisorRow 
                  name="[Advisor Name]"
                  title="Gaming VC Partner"
                  desc="10+ successful investments in esports and competitive platforms."
                />
              </div>
            </div>

            {/* Bottom: Immediate Hires */}
            <div className="bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-8 flex flex-col gap-6">
              <h4 className="text-lg font-black text-white uppercase tracking-widest border-b border-white/10 pb-3 flex items-center gap-2">
                <div className="w-1.5 h-5 bg-blue-400 rounded-full"></div>
                Immediate Hires (Post-Funding)
              </h4>
              
              <div className="grid grid-cols-1 gap-3">
                <HireRow 
                  icon={<Code2 className="w-5 h-5 text-blue-400" />}
                  role="CTO"
                  desc="Platform development, technical leadership"
                />
                <HireRow 
                  icon={<Users className="w-5 h-5 text-blue-400" />}
                  role="Operations Lead"
                  desc="Season management, community operations"
                />
                <HireRow 
                  icon={<MessageSquare className="w-5 h-5 text-blue-400" />}
                  role="Community Manager"
                  desc="Player engagement, influencer partnerships"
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

function AdvisorRow({ name, title, desc }: { name: string; title: string; desc: string }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors border border-transparent hover:border-white/10">
      <div className="w-12 h-12 rounded-full bg-surface border border-white/10 flex items-center justify-center shrink-0 overflow-hidden">
        <User className="w-6 h-6 text-slate-500" />
      </div>
      <div>
        <h5 className="font-black text-white uppercase tracking-wider text-sm">{name}</h5>
        <div className="text-xs font-bold text-accent-purple uppercase tracking-widest mb-1">{title}</div>
        <p className="text-xs text-slate-400 font-medium">{desc}</p>
      </div>
    </div>
  );
}

function HireRow({ icon, role, desc }: { icon: React.ReactNode; role: string; desc: string }) {
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group">
      <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center shrink-0 relative overflow-hidden">
        {icon}
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Plus className="w-3 h-3 text-white" strokeWidth={3} />
        </div>
      </div>
      <div>
        <h5 className="font-black text-white uppercase tracking-wider text-sm">{role}</h5>
        <p className="text-xs text-slate-400 font-medium">{desc}</p>
      </div>
    </div>
  );
}
