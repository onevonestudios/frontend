import { ShieldCheck, Server, Gavel } from "lucide-react";

const SecuritySection = () => {
  return (
    <section className="max-w-7xl mx-auto px-6 mb-20 md:mb-32">
      <div className="bg-slate-50 rounded-3xl border border-slate-100 p-6 sm:p-10 md:p-16 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center gap-10 md:gap-16 relative z-10">
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
              <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-500" />
              <h3 className="text-3xl sm:text-4xl font-bold uppercase font-heading">Security & Fair Play</h3>
            </div>
            <p className="text-muted-foreground text-lg font-display mb-10">
              We take competition seriously. Our platform is built on enterprise-grade security with direct API integrations.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <div className="flex items-start gap-4">
                <Server className="w-6 h-6 text-primary mt-1" />
                <div>
                  <h4 className="font-bold text-xl mb-1 font-heading">EA Server Verification</h4>
                  <p className="text-sm text-muted-foreground font-display">
                    Direct packet inspection ensures no lag switching or manipulation.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Gavel className="w-6 h-6 text-primary mt-1" />
                <div>
                  <h4 className="font-bold text-xl mb-1 font-heading">48hr Dispute Guarantee</h4>
                  <p className="text-sm text-muted-foreground font-display">
                    Human review of any flagged match footage within 48 hours.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 100% Uptime Badge */}
          <div className="w-full md:w-1/3 flex justify-center">
            <div className="relative w-full max-w-[280px] aspect-square bg-white rounded-full border border-slate-100 flex items-center justify-center shadow-xl">
              <div className="text-center">
                <div className="text-6xl font-black font-heading">100%</div>
                <div className="text-sm text-muted-foreground font-heading tracking-widest uppercase">Uptime SLA</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SecuritySection;
