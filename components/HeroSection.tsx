import { Gamepad, Monitor, Gamepad2 } from "lucide-react";
import Link from "next/link";

const HeroSection = () => {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden py-20">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          alt="Gameplay Background"
          className="w-full h-full object-cover opacity-10"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDD45aiU3vCaiZZwy1gLSDx_GSY6iv7iPC47B5ymIW96e5KnRP3ZWWBNnf-FLOSGtvo3ovBlmSm65QcODJl57PlChaj5WDctN0E_AZPUBPJmWSElCoot6AO0L9-DUPoLV-aTBAZPMB60tztpMuhCLNN8SF1s3uOB2J_uMVF3cM1-EEbeOerMWE1-vrjLNbdP3tRykK0jRHfviiDqtnJ9_audsSEVoe8xFHSUKf0QkdKDbDWwSAvgXO2G9auulS14jiOCI5Md-ptqpE"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-white/80 to-white" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center flex flex-col items-center">
        {/* Live Badge */}
        {/* <div className="inline-flex items-center gap-3 px-5 py-2 bg-slate-50 rounded-full border border-slate-100 shadow-sm mb-8">
          <span className="flex h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm font-bold uppercase tracking-[0.2em] font-heading">
            Season 4: Global Finals Live
          </span>
        </div> */}

        {/* Main Heading */}
        <h1 className="text-5xl sm:text-6xl md:text-[8.5rem] font-bold leading-[0.85] tracking-tighter mb-6 uppercase font-heading">
          Dominate <br />
          <span className="text-gradient-primary">The Pitch</span>
        </h1>

        {/* Subheading */}
        <p className="text-lg md:text-2xl text-muted-foreground max-w-3xl font-medium leading-relaxed font-display mb-12">
          The world's most competitive eSports platform for FC tournaments.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-5 w-full justify-center items-center">
          <Link href="/signup" className="w-full sm:w-auto btn-primary px-12 py-5 rounded-lg text-2xl skew-btn">
            <span>Sign Up Free</span>
          </Link>
          {/* <button className="w-full sm:w-auto group relative overflow-hidden bg-white border-2 border-slate-900 px-12 py-5 rounded-lg text-2xl font-bold hover:bg-slate-900 hover:text-white transition-all font-heading uppercase tracking-wider skew-btn">
            <span className="relative z-10">View Pro Tiers</span>
          </button> */}
        </div>

        {/* Cross-Play Badge */}
        <div className="mt-12 md:mt-16 flex flex-col items-center gap-3">
          <div className="flex flex-col sm:flex-row items-center gap-2 px-6 py-3 bg-white rounded-3xl sm:rounded-full border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-accent-purple font-bold">✓</span>
              <span className="text-xs sm:text-sm font-bold uppercase tracking-widest font-heading sm:text-lg sm:mr-4">
                Certified Cross-Play
              </span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-4 sm:ml-2 mt-2 sm:mt-0">
              <Gamepad className="w-5 h-5 text-muted-foreground" />
              <Gamepad2 className="w-5 h-5 text-muted-foreground" />
              <Monitor className="w-5 h-5 text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
