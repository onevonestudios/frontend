import { Globe, Users, MessageCircle } from "lucide-react";
import Link from "next/link";

const Logo = () => (
  <svg className="size-6 text-white" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 4L4 14V34L24 44L44 34V14L24 4ZM24 10.5L38 17.5V30.5L24 37.5L10 30.5V17.5L24 10.5Z" fill="currentColor" />
  </svg>
);

const Footer = () => {
  return (
    <footer className="bg-white py-24 px-6 border-t border-slate-100 relative z-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
        <div className="flex flex-col gap-8 md:col-span-2">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded">
              <Logo />
            </div>
            <h2 className="text-3xl font-bold tracking-tight mt-1 font-heading">oneVone Pro</h2>
          </div>
          <p className="text-muted-foreground max-w-sm font-medium font-display leading-relaxed text-base">
            The premier platform for competitive FC 25/26 gaming. Built for pros, by pros. Level up your game and earn while you play.
          </p>
          <div className="flex gap-4">
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href="#">
              <Globe className="w-5 h-5" />
            </a>
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href="#">
              <Users className="w-5 h-5" />
            </a>
            <a className="w-11 h-11 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm" href="#">
              <MessageCircle className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <h4 className="font-black uppercase text-lg tracking-wider font-heading">Platform</h4>
          <div className="flex flex-col gap-4 font-display text-sm">
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">Find Leagues</a>
            <Link href="/champions-league" className="text-muted-foreground hover:text-primary font-medium transition-colors">Champions League</Link>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">Tournament Rules</a>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">Leaderboards</a>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">Streaming Guide</a>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <h4 className="font-black uppercase text-lg tracking-wider font-heading">Company</h4>
          <div className="flex flex-col gap-4 font-display text-sm">
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">About Us</a>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">Privacy Policy</a>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">Terms of Service</a>
            <a className="text-muted-foreground hover:text-primary font-medium transition-colors" href="#">Support Center</a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] font-bold text-muted-foreground uppercase tracking-widest font-heading">
        <p>© 2024 oneVone Play. All Rights Reserved.</p>
        <p>Made for the FC Community.</p>
      </div>
    </footer>
  );
};

export default Footer;
