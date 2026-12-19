import type { ReactNode } from "react";
import { Gamepad2, Ticket, Trophy, Users, Zap } from "lucide-react";

const features = [
  { icon: Trophy, title: "Seasonal leagues", detail: "Climb the table, earn promotion or fight to stay in your division." },
  { icon: Users, title: "Global rivals", detail: "Meet EA Sports FC players around the world on PS5, Xbox Series X/S and PC." },
  { icon: Zap, title: "Match tracking", detail: "Follow your results and league standings as the season unfolds." },
];

export function EarlyAccess({ pilot = false, children }: { pilot?: boolean; children: ReactNode }) {
  return (
    <>
      <section className="grid items-center gap-10 py-12 sm:py-20 lg:grid-cols-[1.2fr_1fr] lg:gap-[7%]">
        <div>
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.16em]">
            <span className="h-1 w-8 bg-primary" />
            {pilot ? "Pilot program" : "Early access"}
          </p>
          <h1 className="my-6 text-balance text-[clamp(2.75rem,6.6vw,6.5rem)] font-extrabold leading-[.98] tracking-[-.075em]">
            {pilot ? "Play the first fixtures" : "Join the waitlist"}<span className="text-primary">.</span>
          </h1>
          <p className="max-w-[45ch] text-pretty leading-relaxed text-slate-600 sm:text-lg">
            {pilot
              ? "Test our EA Sports FC leagues before launch. Play competitive matches and tell us what to improve. The pilot is free, with no cash prizes."
              : "Get a heads-up when oneVoneStudios opens its EA Sports FC leagues. Compete for promotion and earn rewards when prize competitions go live."}
          </p>
        </div>
        <div className="min-w-0 overflow-hidden rounded-[1.75rem] bg-[#e8e2ff]">
          <div className="space-y-6 bg-[#c4f7eb] p-6 sm:p-9">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[.14em]">
              <Ticket size={28} /> Limited places
            </div>
            <h2 className="text-3xl font-extrabold tracking-[-.055em] sm:text-4xl">
              {pilot ? "Pilot application" : "Early access list"}
            </h2>
            {children}
          </div>
          <div className="relative flex items-center justify-between gap-4 border-t-2 border-dashed border-[#101d30]/25 px-6 py-5 before:absolute before:-left-3 before:-top-3 before:size-6 before:rounded-full before:bg-white after:absolute after:-right-3 after:-top-3 after:size-6 after:rounded-full after:bg-white sm:px-9">
            <span className="flex items-center gap-2 text-sm font-bold"><Gamepad2 /> EA Sports FC</span>
            <span aria-hidden className="h-7 w-24 bg-[repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_4px,currentColor_4px_5px,transparent_5px_9px)]" />
          </div>
        </div>
      </section>
      <section aria-label="League features" className="grid gap-7 rounded-3xl bg-[#101d30] p-7 text-white sm:p-10 md:grid-cols-3">
        {features.map(({ icon: Icon, title, detail }) => (
          <div key={title}>
            <Icon className="mb-4 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{detail}</p>
          </div>
        ))}
      </section>
    </>
  );
}
