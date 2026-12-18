import { ArrowUp, Youtube } from "lucide-react";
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
    <footer className="relative z-20 border-t border-foreground/10 bg-white px-[5%] pt-14 pb-28 text-foreground lg:pb-7">
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[2fr_1fr_1fr_auto] lg:gap-12">
        <div className="col-span-2 flex flex-col items-start gap-5 lg:col-span-1">
          <Link href="/"><Logo size="sm" /></Link>
          <p className="max-w-[15ch] text-3xl font-extrabold leading-[1.02] tracking-tighter md:text-5xl">
            {SITE_CONFIG.tagline}
          </p>
          <div className="flex gap-2 [&_a:hover]:bg-primary [&_a:hover]:text-foreground [&_a]:shadow-none">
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

        <nav aria-label="Platform" className="flex flex-col gap-5">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><span className="size-2 rounded-full bg-primary" />Platform</h2>
          <div className="flex flex-col items-start gap-3 text-sm [&_a]:text-foreground [&_a:hover]:underline [&_a]:underline-offset-4">
            <Link href="/leagues" className="text-muted-foreground hover:text-primary font-medium transition-colors">Find Leagues</Link>
            <Link href="/watch" className="text-muted-foreground hover:text-primary font-medium transition-colors">Live streams &amp; VOD</Link>
            <Link href="/champions-league" className="text-muted-foreground hover:text-primary font-medium transition-colors">Champions League</Link>
            <Link href="/rules" className="text-muted-foreground hover:text-primary font-medium transition-colors">Tournament Rules</Link>
            <Link href="/champions-league/bracket" className="text-muted-foreground hover:text-primary font-medium transition-colors">Leaderboards</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/store">Store</Link>
          </div>
        </nav>

        <nav aria-label="Company" className="flex flex-col gap-5">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest"><span className="size-2 rounded-full bg-accent-purple" />Company</h2>
          <div className="flex flex-col items-start gap-3 text-sm [&_a]:text-foreground [&_a:hover]:underline [&_a]:underline-offset-4">
            <Link href="/privacy" className="text-muted-foreground hover:text-primary font-medium transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-muted-foreground hover:text-primary font-medium transition-colors">Terms of Service</Link>
            <Link href="/support" className="text-muted-foreground hover:text-primary font-medium transition-colors">Support Center</Link>
            <Link href="/contact" className="text-muted-foreground hover:text-primary font-medium transition-colors">Contact Us</Link>
          </div>
        </nav>
        <a href="#top" aria-label="Back to top" className="absolute right-[5%] top-12 grid size-12 place-items-center rounded-full bg-primary transition-colors hover:bg-foreground hover:text-white lg:static">
          <ArrowUp size={21} />
        </a>
      </div>

      <div aria-hidden="true" className="mt-10 select-none text-center text-[11vw] font-black leading-none tracking-[-.085em]">
        one<span className="text-gradient-primary">V</span>one Studios
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-6 text-xs font-medium text-muted-foreground">
        <p>{SITE_CONFIG.copyright}</p>
        <p>{SITE_CONFIG.madeBy}</p>
      </div>
    </footer>
  );
};

export default Footer;
