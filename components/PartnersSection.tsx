import { Tv, Trophy, Youtube } from "lucide-react";

function TwitchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
    </svg>
  );
}

const PartnersSection = () => {
  return (
    <section className="border-y border-slate-100 bg-slate-50 py-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          
          <div className="flex items-center gap-2 group cursor-default">
            <Youtube className="w-8 h-8 text-slate-900 group-hover:text-[#FF0000] transition-colors" />
            <span className="font-black text-xl tracking-tighter font-heading">YOUTUBE</span>
          </div>

          <div className="flex items-center gap-2 group cursor-default">
            <TwitchIcon className="w-8 h-8 text-slate-900 group-hover:text-[#9146FF] transition-colors" />
            <span className="font-black text-xl tracking-tighter font-heading">TWITCH</span>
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
