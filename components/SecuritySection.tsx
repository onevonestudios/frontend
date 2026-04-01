import { ShieldCheck, Server, Gavel, Video } from "lucide-react";

const SecuritySection = () => {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20 md:py-32">
      <div className="rounded-3xl p-8 md:p-12 lg:p-16 relative overflow-hidden border border-slate-200/50 shadow-2xl">
        {/* Background matching Hero pattern */}
        <div className="absolute inset-0 z-0">
          <img
            alt="Gameplay Background"
            className="w-full h-full object-cover opacity-10"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDD45aiU3vCaiZZwy1gLSDx_GSY6iv7iPC47B5ymIW96e5KnRP3ZWWBNnf-FLOSGtvo3ovBlmSm65QcODJl57PlChaj5WDctN0E_AZPUBPJmWSElCoot6AO0L9-DUPoLV-aTBAZPMB60tztpMuhCLNN8SF1s3uOB2J_uMVF3cM1-EEbeOerMWE1-vrjLNbdP3tRykK0jRHfviiDqtnJ9_audsSEVoe8xFHSUKf0QkdKDbDWwSAvgXO2G9auulS14jiOCI5Md-ptqpE"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-slate-900/95 to-slate-950" />
          {/* Subtle accent glow */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3" />
        </div>
        
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 relative z-10">
          
          {/* Left: Headline & Intro */}
          <div className="lg:w-1/3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white font-bold text-xs tracking-widest uppercase mb-6">
              <ShieldCheck className="w-4 h-4 text-primary" />
              Fair Play
            </div>
            <h2 className="text-4xl md:text-5xl font-black uppercase font-heading tracking-tighter text-white leading-none mb-6">
              Zero <br />
              <span className="text-slate-500">Tolerance</span>
            </h2>
            <p className="text-slate-400 font-display text-lg leading-relaxed">
              Our proprietary validation systems ensure that the only thing determining your rank is your ability on the pitch. No faked scores, no cheating, no excuses.
            </p>
          </div>

          {/* Right: Feature Grid */}
          <div className="lg:w-2/3 grid sm:grid-cols-2 gap-x-8 gap-y-10">
            
            <div className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-1">
                <Server className="w-5 h-5 text-primary" />
              </div>
              <h4 className="font-bold text-xl font-heading uppercase tracking-wider text-white">
                API Validation
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed font-medium">
                We pull match data directly from EA servers. If the telemetry doesn't match the reported score, the match is instantly voided.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-1">
                <Video className="w-5 h-5 text-accent-purple" />
              </div>
              <h4 className="font-bold text-xl font-heading uppercase tracking-wider text-white">
                AI Match Detection
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed font-medium">
                Stream your matches directly to our platform. Our AI-powered streaming rooms automatically detect gameplay events and verify final scores in real-time.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center mb-1">
                <Gavel className="w-5 h-5 text-red-400" />
              </div>
              <h4 className="font-bold text-xl font-heading uppercase tracking-wider text-white">
                Active Tribunal
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed font-medium">
                Disconnections or toxicity? Flag a match and our 24/7 human admin team will review the footage and resolve the dispute.
              </p>
            </div>

            {/* 100% Uptime Stat */}
            <div className="flex flex-col justify-center p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-5xl font-black font-heading text-white mb-1">100%</div>
              <div className="text-xs text-primary font-bold tracking-widest uppercase">
                Dispute Resolution Rate
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default SecuritySection;
