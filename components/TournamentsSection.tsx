import { ArrowRight, Trophy, ArrowUpCircle, ArrowDownCircle, DollarSign } from "lucide-react";
import Link from "next/link";

const TournamentsSection = () => {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-20 gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs tracking-widest uppercase mb-6">
            League Structure
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-none font-heading uppercase text-slate-900">
            Fight for <span className="text-primary">Promotion.</span><br />
            Play for <span className="text-accent-purple">Payouts.</span>
          </h2>
          <p className="text-muted-foreground mt-6 font-display font-medium text-lg leading-relaxed">
            Every match matters. Climb through the divisions, avoid relegation, and qualify for the Champions League where the biggest prize pools await.
          </p>
        </div>
        <Link href="/leagues" className="btn-primary px-8 py-4 rounded-xl text-lg skew-btn group shrink-0">
          <span>
            <div className="flex items-center justify-center gap-2 whitespace-nowrap">
              View All Leagues
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform shrink-0" />
            </div>
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: The Champions League (Hero Card) */}
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-slate-200 group glow-card bg-slate-900">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105 opacity-40 mix-blend-overlay"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCMBSUkqVnvsjm5BdKxJ6McBjHqmhcgsA7t71tVa9GIblBEyGZF26WLaUG03dgFuiiHmx0mhU9KCxmg3Ku_r9DbxVhahTBz8ReZ00M2U14mct-w6QtehSaTxwARHhYns2tTmidTD4z3rZJtQHd25ITed5gTZTP1RX8mLWB23g6MR0iOxTeiE_mSucOimBDDkecDk56H5sRVbLSvGGW4Abw02tm4VwWHwIXOZpReBUP2svNljMDCrTZKR0x1UIsGk_mOFhA3taZVTHs')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
          
          <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-end min-h-[400px] md:min-h-[500px]">
            <div className="absolute top-6 right-6 md:top-8 md:right-8 bg-[#FFD700] text-slate-900 font-black px-5 py-2 rounded-xl shadow-xl transform rotate-2 font-heading text-xl tracking-wide flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              10,000+ POOL
            </div>
            
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mb-8">
              <Trophy className="w-8 h-8 text-[#FFD700]" />
            </div>

            <h3 className="text-4xl md:text-5xl font-black mb-4 uppercase font-heading text-white tracking-tight">
              Champions League
            </h3>
            <p className="text-slate-300 font-display text-base md:text-lg mb-8 max-w-md leading-relaxed">
              The absolute pinnacle. The top 4 players from our highest divisions qualify for this exclusive, sponsor-backed showdown.
            </p>
            
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-4 py-2 rounded-lg bg-white/10 text-white backdrop-blur-sm border border-white/10 text-sm font-bold uppercase tracking-wider font-heading">
                Invite Only
              </span>
              <span className="px-4 py-2 rounded-lg bg-white/10 text-white backdrop-blur-sm border border-white/10 text-sm font-bold uppercase tracking-wider font-heading">
                Elite Tier
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Promotion & Relegation Flow */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Promotion Card */}
          <div className="flex-1 rounded-3xl bg-slate-50 border border-slate-200 p-8 flex flex-col justify-center relative overflow-hidden group hover:border-primary/30 transition-colors">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-colors" />
            
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <ArrowUpCircle className="w-6 h-6 text-primary" />
              </div>
              <h4 className="text-2xl font-black uppercase font-heading text-slate-900 tracking-wider">
                Promotion
              </h4>
            </div>
            
            <p className="text-muted-foreground font-medium leading-relaxed relative z-10">
              Finish in the top 3 of your division to earn promotion. Higher divisions mean tougher opponents, but significantly larger seasonal prize pools.
            </p>
          </div>

          {/* Relegation Card */}
          <div className="flex-1 rounded-3xl bg-slate-50 border border-slate-200 p-8 flex flex-col justify-center relative overflow-hidden group hover:border-destructive/30 transition-colors">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-destructive/10 rounded-full blur-2xl group-hover:bg-destructive/20 transition-colors" />
            
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <ArrowDownCircle className="w-6 h-6 text-destructive" />
              </div>
              <h4 className="text-2xl font-black uppercase font-heading text-slate-900 tracking-wider">
                Relegation
              </h4>
            </div>
            
            <p className="text-muted-foreground font-medium leading-relaxed relative z-10">
              Fall into the bottom 3 and you drop a division. You'll need to fight your way back up next season to reclaim your status and earnings potential.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default TournamentsSection;
