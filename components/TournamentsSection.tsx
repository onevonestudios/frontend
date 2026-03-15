import { ArrowRight } from "lucide-react";
import Link from "next/link";

const TournamentsSection = () => {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 md:mb-16 gap-4">
        <div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-none font-heading">Elite Tournaments</h2>
          <p className="text-muted-foreground mt-4 font-display font-medium text-lg">
            Compete for the biggest prize pools in FC gaming.
          </p>
        </div>
        <a className="text-primary font-heading text-xl uppercase tracking-wider hover:text-foreground transition-colors flex items-center gap-2 group" href="#">
          View Schedule
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Champions League Card */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-100 group glow-card">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105 opacity-80"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCMBSUkqVnvsjm5BdKxJ6McBjHqmhcgsA7t71tVa9GIblBEyGZF26WLaUG03dgFuiiHmx0mhU9KCxmg3Ku_r9DbxVhahTBz8ReZ00M2U14mct-w6QtehSaTxwARHhYns2tTmidTD4z3rZJtQHd25ITed5gTZTP1RX8mLWB23g6MR0iOxTeiE_mSucOimBDDkecDk56H5sRVbLSvGGW4Abw02tm4VwWHwIXOZpReBUP2svNljMDCrTZKR0x1UIsGk_mOFhA3taZVTHs')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
          <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-end min-h-[350px] md:min-h-[450px]">
            <div className="absolute top-4 right-4 md:top-8 md:right-8 bg-[#FFD700] text-foreground font-black px-4 md:px-5 py-1.5 md:py-2 rounded-lg shadow-xl transform rotate-2 font-heading text-lg md:text-xl tracking-wide">
              $15,000+ POOL
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-4 md:mb-5">
              <span className="px-3 md:px-4 py-1.5 rounded-full bg-primary text-white text-[10px] md:text-xs font-bold uppercase tracking-wider font-heading">
                Elite Tier
              </span>
              <span className="px-3 md:px-4 py-1.5 rounded-full bg-emerald-500 text-white text-[10px] md:text-xs font-bold uppercase tracking-wider font-heading">
                Free Entry
              </span>
            </div>
            <h3 className="text-3xl md:text-5xl font-bold mb-3 md:mb-4 uppercase italic font-heading">Champions League</h3>
            <p className="text-muted-foreground font-display text-sm md:text-base mb-8 md:mb-10 max-w-md leading-relaxed">
              The pinnacle of competition. The top 4 players from our top 4 leagues qualify for this prestigious, sponsor-backed showdown for the Champions Trophy.
            </p>
            <Link href="/champions-league" className="w-full sm:w-auto">
              <button className="w-full btn-primary px-10 py-4 rounded-xl text-xl">
                View Details
              </button>
            </Link>
          </div>
        </div>

        {/* Weekly Pro Clash Card */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-100 group purple-glow bg-white transition-all duration-300">
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105 opacity-80"
            style={{
              backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuCqP0xhE2zfde5c4hrLhxbTwGq9yfrs7CGjY2OvXespDehdiHuVoaFAArgV1Wpje7T119oI9iBTh1siY2d2c5Qmyc0UlYb0P0n_9Hj9FNUlhQsqf486Sm2-hp9hMlqi4n69J6g5uB2RtD_OsecNazOM-alfcNJGalOmw3_fkayBL6qY9hKm458eATO-JTLFy_Ln4Qplt--sqmdKP5gFvVl3astcR5PbUatU-7zI0tXYwxOvhFfJQb9X9xJ7MHfkcLS381oOFgo_rpM')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
          <div className="relative z-10 p-8 md:p-12 h-full flex flex-col justify-end min-h-[350px] md:min-h-[450px]">
            <div className="absolute top-4 right-4 md:top-8 md:right-8 bg-accent-purple text-white font-black px-4 md:px-5 py-1.5 md:py-2 rounded-lg shadow-xl transform -rotate-2 font-heading text-lg md:text-xl tracking-wide">
              $5,000+ WEEKLY
            </div>
            <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-4 md:mb-5">
              <span className="px-3 md:px-4 py-1.5 rounded-full bg-accent-purple/10 text-accent-purple border border-accent-purple/20 text-[10px] md:text-xs font-bold uppercase tracking-wider font-heading">
                Open Tier
              </span>
              <span className="px-3 md:px-4 py-1.5 rounded-full bg-white/80 border border-slate-200 text-[10px] md:text-xs font-bold uppercase tracking-wider font-heading">
                Wednesdays
              </span>
            </div>
            <h3 className="text-3xl md:text-5xl font-bold mb-3 md:mb-4 uppercase italic font-heading">Weekly Pro Clash</h3>
            <p className="text-muted-foreground font-display text-sm md:text-base mb-8 md:mb-10 max-w-md leading-relaxed">
              Mid-week madness. Fast-paced swiss format tournament open to all skill levels.
            </p>
            <button className="w-full sm:w-auto bg-foreground text-white px-10 py-4 rounded-xl font-bold font-heading text-xl uppercase tracking-wide hover:bg-slate-800 transition-all shadow-lg">
              View Details
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TournamentsSection;
