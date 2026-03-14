import { Tv, Wallet, Trophy } from "lucide-react";

const PartnersSection = () => {
  return (
    <section className="border-y border-slate-100 bg-surface py-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 lg:gap-24 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          <div className="flex items-center gap-2 group cursor-default">
            <svg className="h-8 w-8 text-slate-900 group-hover:text-[#00FF00] transition-colors" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z" />
            </svg>
            <span className="font-black text-xl tracking-tighter font-heading">RAZER</span>
          </div>

          <div className="flex items-center gap-2 group cursor-default">
            <svg className="h-8 w-8 text-slate-900 group-hover:text-[#00B4D8] transition-colors" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 16.5c0 .38-.21.71-.53.88l-7.9 4.44c-.16.12-.36.18-.57.18-.21 0-.41-.06-.57-.18l-7.9-4.44A.991.991 0 0 1 3 16.5v-9c0-.38.21-.71.53-.88l7.9-4.44c.16-.12.36-.18.57-.18.21 0 .41.06.57.18l7.9 4.44c.32.17.53.5.53.88v9zM12 4.15L6.04 7.5 12 10.85l5.96-3.35L12 4.15z" />
            </svg>
            <span className="font-black text-xl tracking-tighter font-heading">LOGITECH G</span>
          </div>

          <div className="flex items-center gap-2 group cursor-default">
            <Tv className="w-8 h-8 text-slate-900 group-hover:text-[#6441a5] transition-colors" />
            <span className="font-black text-xl tracking-tighter font-heading">TWITCH</span>
          </div>

          <div className="flex items-center gap-2 group cursor-default">
            <Wallet className="w-8 h-8 text-slate-900 group-hover:text-[#00457C] transition-colors" />
            <span className="font-black text-xl tracking-tighter font-heading">PAYPAL</span>
          </div>

          <div className="flex items-center gap-2 group cursor-default">
            <Trophy className="w-8 h-8 text-slate-900 group-hover:text-[#FF4500] transition-colors" />
            <span className="font-black text-xl tracking-tighter font-heading">EA SPORTS</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;
