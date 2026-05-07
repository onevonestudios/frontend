import { 
  Mail, 
  Globe, 
  Trophy, 
  Gamepad2,
  Smartphone,
  ArrowUpRight,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export function ClosingSlide() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#02040A] snap-start shrink-0">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.18),transparent_30%),radial-gradient(circle_at_85%_70%,rgba(45,212,191,0.16),transparent_32%),linear-gradient(135deg,#02040A_0%,#070B16_55%,#02040A_100%)]" />
      <div className="absolute inset-0 opacity-[0.06] bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-[size:72px_72px]" />
      <div className="absolute -left-24 top-20 h-80 w-80 rounded-full border border-primary/20" />
      <div className="absolute right-10 top-10 opacity-[0.06]">
        <Logo size="lg" className="scale-[4]" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-8 py-10">
        <div className="flex items-center justify-between">
          <Logo size="md" />
          <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-black uppercase tracking-[0.28em] text-primary">
            Final Slide
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-[1.18fr_0.82fr]">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-primary">
              <Sparkles className="h-4 w-4" />
              Football culture, rebuilt for gamers
            </div>

            <div className="space-y-5">
              <h2 className="max-w-4xl text-5xl font-black uppercase leading-[0.92] tracking-tight text-white md:text-7xl lg:text-8xl">
                Every Match
                <span className="block bg-gradient-to-r from-primary via-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                  Matters.
                </span>
              </h2>
              <p className="max-w-3xl text-xl font-bold leading-snug text-slate-200 md:text-2xl">
                We&apos;re building the infrastructure where football passion finally pays back, from console players in London to mobile players in Lagos.
              </p>
            </div>

            <div className="grid max-w-3xl grid-cols-3 gap-3">
              <ClosingProof icon={<Gamepad2 className="h-5 w-5" />} label="Console" value="Premium" />
              <ClosingProof icon={<Smartphone className="h-5 w-5" />} label="Mobile" value="Scale" />
              <ClosingProof icon={<Trophy className="h-5 w-5" />} label="Core Belief" value="Skill Pays" />
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-primary/25 via-cyan-400/10 to-transparent blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/[0.06] p-7 shadow-2xl backdrop-blur-2xl">
              <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-primary/10" />

              <div className="relative space-y-7">
                <div className="space-y-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/30 bg-primary/15 text-primary">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <p className="text-3xl font-black leading-tight text-white md:text-4xl">
                    Let&apos;s build the future of competitive 1v1 football together.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
                  <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">Contact</p>
                  <div className="mt-4 space-y-4">
                    <div>
                      <h3 className="text-2xl font-black uppercase tracking-wide text-white">Chidi Nkwocha</h3>
                      <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Founder & CEO</p>
                    </div>
                    <div className="space-y-3 text-slate-300">
                      <ContactLink href="mailto:chidi@onevonestudios.com" icon={<Mail className="h-4 w-4" />}>
                        chidi@onevonestudios.com
                      </ContactLink>
                      <ContactLink href="https://onevonestudios.com" icon={<Globe className="h-4 w-4" />}>
                        onevonestudios.com
                      </ContactLink>
                    </div>
                  </div>
                </div>

                <a
                  href="mailto:chidi@onevonestudios.com"
                  className="flex items-center justify-between rounded-2xl bg-primary px-5 py-4 text-[#02040A] transition-transform hover:-translate-y-0.5"
                >
                  <span className="text-sm font-black uppercase tracking-[0.2em]">Start The Conversation</span>
                  <ArrowUpRight className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-5 text-center md:grid-cols-3">
          <FooterMetric label="Raise" value="$500k-$1M" />
          <FooterMetric label="Year 1 Target" value="$54k Revenue" />
          <FooterMetric label="Long-Term Valuation Target" value="$250M-$500M" />
        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function ClosingProof({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur-xl">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
        {icon}
      </div>
      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-black uppercase tracking-wide text-white">{value}</p>
    </div>
  );
}

function ContactLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined} className="flex items-center gap-3 text-sm font-bold transition-colors hover:text-white">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
      {children}
    </a>
  );
}

function FooterMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className={cn("rounded-2xl border border-white/10 bg-black/25 px-4 py-3")}>
      <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-black uppercase tracking-wider text-white">{value}</p>
    </div>
  );
}
