import type { ReactNode } from "react";
import { FileSignature, Flag, Mail, Radio, ShieldCheck } from "lucide-react";
import LandingNav from "./LandingNav";
import Footer from "@/components/Footer";
import s from "./publicPage.module.css";

const pages = {
  missing: { label: "404 · Out of play", title: "Page not found", icon: Flag, accent: "--accent-coral" },
  watch: { label: "Broadcast studio", title: "Watch matches", icon: Radio, accent: "--accent-coral" },
  rules: { label: "Fair play", title: "Match rules", icon: Flag, accent: "--primary" },
  privacy: { label: "Data protection", title: "Privacy policy", icon: ShieldCheck, accent: "--accent-purple" },
  terms: { label: "Player agreement", title: "Terms of service", icon: FileSignature, accent: "--primary" },
  contact: { label: "Contact the team", title: "Get in touch", icon: Mail, accent: "--accent-purple" },
};

type Props = { page: keyof typeof pages; intro: ReactNode; children: ReactNode };

export default function PublicPage({ page, intro, children }: Props) {
  const { label, title, icon: Icon, accent } = pages[page];
  return (
    <div id="top" className="bg-white text-slate-900 selection:bg-primary/25">
      <LandingNav />
      <main className={s.main}>
        <header className={s.hero}>
          <div>
            <div className={s.kicker}>{label}</div>
            <h1>{title}<span className="text-primary">.</span></h1>
            <div className={s.intro}>{intro}</div>
          </div>
          <div aria-hidden="true" className={s.badge} style={{ backgroundColor: `hsl(var(${accent}))` }}>
            <Icon size={64} strokeWidth={1.6} />
            <span>1V1</span>
          </div>
        </header>
        {children}
      </main>
      <Footer />
    </div>
  );
}
