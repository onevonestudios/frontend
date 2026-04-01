import { ArrowRight, Ticket, RefreshCw, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";

const LiveSection = () => {
  return (
    <section className="max-w-7xl mx-auto px-6 py-12 mb-16 md:mb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary font-bold text-xs tracking-widest uppercase mb-6">
            Digital Assets
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter leading-none font-heading uppercase text-slate-900">
            Mint, Trade, and <br />
            <span className="text-primary">Surrender</span> Cards
          </h2>
          <p className="text-muted-foreground mt-6 font-display font-medium text-lg leading-relaxed">
            Promotional cards are your ticket to higher divisions. Mint them by finishing in the top 3 of your division, surrender them to rank up, or trade them on the marketplace for real-world value.
          </p>
        </div>
        <Link href="/store" className="btn-primary px-8 py-4 rounded-xl text-lg skew-btn group shrink-0">
          <span>
            <div className="flex items-center justify-center gap-2 whitespace-nowrap">
              Visit Store
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform shrink-0" />
            </div>
          </span>
        </Link>
      </div>

      {/* Grid of Promotional Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16">
        <div className="transform lg:translate-y-6 transition-transform hover:-translate-y-2 duration-500">
          <PromotionalCardVIP
            skillTier="CHAMPIONS"
            tierType="LEAGUE"
            valueCents={15000}
            currency="USD"
            status="OWNED"
            label="Champions League Pass"
            className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]"
          />
        </div>
        <div className="transform lg:-translate-y-2 transition-transform hover:-translate-y-6 duration-500 relative z-10">
          <PromotionalCardVIP
            skillTier="ELITE"
            tierType="PREMIER"
            valueCents={5000}
            currency="USD"
            status="LISTED"
            label="Elite Premier Pass"
            className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]"
          />
        </div>
        <div className="transform lg:translate-y-2 transition-transform hover:-translate-y-2 duration-500">
          <PromotionalCardVIP
            skillTier="ADVANCED"
            tierType="CONFERENCE"
            valueCents={2500}
            currency="USD"
            status="OWNED"
            label="Advanced Conference Pass"
            className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]"
          />
        </div>
        <div className="transform lg:translate-y-10 transition-transform hover:-translate-y-2 duration-500">
          <PromotionalCardVIP
            skillTier="INTERMEDIATE"
            tierType="REGIONAL"
            valueCents={1000}
            currency="USD"
            status="RESERVED"
            label="Intermediate Regional Pass"
            className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]"
          />
        </div>
      </div>

      {/* Card Mechanics Explanation */}
      <div className="grid md:grid-cols-3 gap-6 bg-slate-50 rounded-3xl p-8 border border-slate-100">
        <div className="flex flex-col gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
            <Ticket className="w-5 h-5 text-primary" />
          </div>
          <h4 className="font-black uppercase font-heading tracking-wider text-slate-900">1. Mint & Enter</h4>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed">
            Purchase or earn promotional cards to gain entry into exclusive, high-stakes leagues and tournaments.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent-purple/10 flex items-center justify-center mb-2">
            <RefreshCw className="w-5 h-5 text-accent-purple" />
          </div>
          <h4 className="font-black uppercase font-heading tracking-wider text-slate-900">2. Surrender to Climb</h4>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed">
            Ready to move up? Surrender your current division card as part of the requirement to enter the next tier.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-2">
            <ShoppingCart className="w-5 h-5 text-emerald-600" />
          </div>
          <h4 className="font-black uppercase font-heading tracking-wider text-slate-900">3. Trade for Value</h4>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed">
            Don't need a card anymore? List it on the player marketplace. High-tier cards retain significant market value.
          </p>
        </div>
      </div>
    </section>
  );
};

export default LiveSection;
