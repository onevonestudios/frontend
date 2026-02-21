import { Globe, Users, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand";
import { SITE_CONFIG, EXTERNAL_LINKS } from "@/lib/constants";

const Footer = () => {
  return (
    <footer className="bg-white py-24 px-6 border-t border-slate-100 relative z-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
        <div className="flex flex-col gap-8 md:col-span-2">
          <Logo size="lg" />
          <p className="text-muted-foreground max-w-sm font-medium font-display leading-relaxed text-base">
            {SITE_CONFIG.description} {SITE_CONFIG.tagline}
          </p>
          <div className="flex gap-4">
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href={EXTERNAL_LINKS.discord} aria-label="Discord">
              <Globe className="w-5 h-5" />
            </a>
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href={EXTERNAL_LINKS.twitter} aria-label="Twitter">
              <Users className="w-5 h-5" />
            </a>
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href={EXTERNAL_LINKS.support} aria-label="Support">
              <MessageCircle className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <h4 className="font-black uppercase text-lg tracking-wider font-heading">Platform</h4>
          <div className="flex flex-col gap-4 font-display text-sm">
            <Link href="/leagues" className="text-muted-foreground hover:text-primary font-medium transition-colors">Find Leagues</Link>
            <Link href="/champions-league" className="text-muted-foreground hover:text-primary font-medium transition-colors">Champions League</Link>
            <Link href="/rules" className="text-muted-foreground hover:text-primary font-medium transition-colors">Tournament Rules</Link>
            <Link href="/terms" className="text-muted-foreground hover:text-primary font-medium transition-colors">Terms</Link>
            <Link href="/tournament-bracket" className="text-muted-foreground hover:text-primary font-medium transition-colors">Leaderboards</Link>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href={EXTERNAL_LINKS.support}>Streaming Guide</a>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <h4 className="font-black uppercase text-lg tracking-wider font-heading">Company</h4>
          <div className="flex flex-col gap-4 font-display text-sm">
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href={EXTERNAL_LINKS.support}>About Us</a>
            <Link href="/privacy" className="text-muted-foreground hover:text-primary font-medium transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="text-muted-foreground hover:text-primary font-medium transition-colors">Terms of Service</Link>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href={EXTERNAL_LINKS.support}>Support Center</a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] font-bold text-muted-foreground uppercase tracking-widest font-heading">
        <p>{SITE_CONFIG.copyright}</p>
        <p>{SITE_CONFIG.madeBy}</p>
      </div>
    </footer>
  );
};

export default Footer;
