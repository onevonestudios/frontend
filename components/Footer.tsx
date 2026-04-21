import { Youtube } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { SITE_CONFIG, EXTERNAL_LINKS } from "@/lib/constants";

function XIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

function TwitchIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
        </svg>
    );
}

function TikTokIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
    );
}

const Footer = () => {
  return (
    <footer className="bg-white py-16 md:py-24 px-6 border-t border-slate-100 relative z-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-16">
        <div className="flex flex-col gap-8 md:col-span-2">
          <Link href="/" className="inline-block">
            <Logo size="lg" />
          </Link>
          <p className="text-muted-foreground max-w-sm font-medium font-display leading-relaxed text-base">
            {SITE_CONFIG.description} {SITE_CONFIG.tagline}
          </p>
          <div className="flex gap-4">
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href={EXTERNAL_LINKS.x} target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)">
              <XIcon className="w-5 h-5" />
            </a>
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href={EXTERNAL_LINKS.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
              <Youtube className="w-5 h-5" />
            </a>
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href={EXTERNAL_LINKS.twitch} target="_blank" rel="noopener noreferrer" aria-label="Twitch">
              <TwitchIcon className="w-5 h-5" />
            </a>
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href={EXTERNAL_LINKS.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok">
              <TikTokIcon className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <h4 className="font-black uppercase text-lg tracking-wider font-heading">Platform</h4>
          <div className="flex flex-col gap-4 font-display text-sm">
            <Link href="/leagues" className="text-muted-foreground hover:text-primary font-medium transition-colors">Find Leagues</Link>
            <Link href="/watch" className="text-muted-foreground hover:text-primary font-medium transition-colors">Live streams &amp; VOD</Link>
            <Link href="/champions-league" className="text-muted-foreground hover:text-primary font-medium transition-colors">Champions League</Link>
            <Link href="/rules" className="text-muted-foreground hover:text-primary font-medium transition-colors">Tournament Rules</Link>
            <Link href="/terms" className="text-muted-foreground hover:text-primary font-medium transition-colors">Terms</Link>
            <Link href="/champions-league/bracket" className="text-muted-foreground hover:text-primary font-medium transition-colors">Leaderboards</Link>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href={EXTERNAL_LINKS.support}>Streaming Guide</a>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <h4 className="font-black uppercase text-lg tracking-wider font-heading">Company</h4>
          <div className="flex flex-col gap-4 font-display text-sm">
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href={EXTERNAL_LINKS.support}>About Us</a>
            <Link href="/privacy" className="text-muted-foreground hover:text-primary font-medium transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-muted-foreground hover:text-primary font-medium transition-colors">Terms of Service</Link>
            <Link href="/support" className="text-muted-foreground hover:text-primary font-medium transition-colors">Support Center</Link>
            <Link href="/contact" className="text-muted-foreground hover:text-primary font-medium transition-colors">Contact Us</Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 md:mt-20 pt-8 md:pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-4 text-[11px] font-bold text-muted-foreground uppercase tracking-widest font-heading">
        <p>{SITE_CONFIG.copyright}</p>
        <p>{SITE_CONFIG.madeBy}</p>
      </div>
    </footer>
  );
};

export default Footer;
