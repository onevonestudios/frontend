import { 
  CheckCircle2, 
  Trophy, 
  ArrowUpDown, 
  Video, 
  Wallet, 
  ArrowUp, 
  ArrowDown,
  Gamepad2,
  Smartphone
} from "lucide-react";

export function SolutionSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-background snap-start shrink-0 py-8">
      {/* Subtle Geometric Football Pitch Background (Faded) */}
      <div className="absolute inset-0 z-0 opacity-[0.02] pointer-events-none flex items-center justify-center text-white">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1200 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-12 scale-[1.75]"
        >
          <rect x="100" y="100" width="1000" height="600" stroke="currentColor" strokeWidth="4" />
          <line x1="600" y1="100" x2="600" y2="700" stroke="currentColor" strokeWidth="4" />
          <circle cx="600" cy="400" r="100" stroke="currentColor" strokeWidth="4" />
          <circle cx="600" cy="400" r="4" fill="currentColor" />
        </svg>
      </div>

      {/* Radial Gradient overlay for premium feel */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.15),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-6">
        
        {/* Header */}
        <div className="space-y-3 max-w-5xl text-center mx-auto mt-2">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            We Bring the Football League System into Gaming
          </h2>
          <p className="text-lg md:text-xl font-bold text-primary uppercase tracking-widest leading-relaxed">
            The structure millions already understand. The drama they crave. Real rewards, with verifiable integrity.<br/>
            <span className="text-white">On console. On mobile. One platform, two ecosystems.</span>
          </p>
        </div>

        {/* Middle: 4 Points & Mockup */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full mt-2">
          {/* Left Column: Solutions (7 cols) */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6">
              <SolutionItem
                icon={<Trophy className="w-5 h-5" />}
                title="Structured 1v1 Leagues"
                desc="Tables, fixtures, 3 points for a win — not brackets, not cups."
              />
              <SolutionItem
                icon={<ArrowUpDown className="w-5 h-5" />}
                title="Promotion & Relegation"
                desc="Climb the table or fight to stay up — every season."
              />
              <SolutionItem
                icon={<Video className="w-5 h-5" />}
                title="Live Streaming Verification"
                desc="Every paid match streams to Twitch/YouTube and is bound to the fixture by a unique verification code."
              />
              <SolutionItem
                icon={<Wallet className="w-5 h-5" />}
                title="Wallet-Backed Cash Rewards"
                desc="Top finishers earn cash payouts and tradeable promotional cards, settled through a regulated wallet."
              />
            </div>
          </div>

          {/* Right Column: Visual Mockup (5 cols) */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <LeagueTableMockup />
          </div>
        </div>

        {/* Bottom: Two Ecosystems Panel */}
        <div className="w-full mt-2 flex flex-col gap-4">
          <div className="flex items-center justify-center gap-4 text-center">
            <div className="h-px bg-white/10 flex-1"></div>
            <h3 className="text-lg font-black text-white uppercase tracking-widest">
              One League System. Two Ecosystems.
            </h3>
            <div className="h-px bg-white/10 flex-1"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Console League */}
            <div className="bg-primary/20 border border-primary/40 rounded-2xl p-5 flex flex-col gap-3 backdrop-blur-sm shadow-[0_0_30px_hsl(var(--primary)/0.1)]">
              <div className="flex items-center justify-between border-b border-primary/20 pb-3">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-primary" />
                  <h4 className="text-lg font-black text-white uppercase tracking-wider">Console League</h4>
                </div>
                <span className="bg-black/40 text-primary text-xs font-bold px-2 py-1 rounded border border-primary/20">$10–100 / Season</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-200 font-medium">
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></div> <strong>EA Sports FC</strong> on PS5, Xbox, PC</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></div> Premium-tier serious players</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></div> Same 4-tier pyramid</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></div> Same promotion / relegation</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></div> Same Champions League path</li>
              </ul>
            </div>

            {/* Mobile League */}
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 flex flex-col gap-3 backdrop-blur-sm">
              <div className="flex items-center justify-between border-b border-primary/10 pb-3">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-teal-400" />
                  <h4 className="text-lg font-black text-white uppercase tracking-wider">Mobile League</h4>
                </div>
                <span className="bg-black/40 text-teal-400 text-xs font-bold px-2 py-1 rounded border border-primary/10">$5–25 / Season</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-300 font-medium">
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-teal-400/50 shrink-0"></div> <strong>EA Sports FC Mobile</strong> (iOS & Android)</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-teal-400/50 shrink-0"></div> Mass-market, mobile-first</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-teal-400/50 shrink-0"></div> Same 4-tier pyramid</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-teal-400/50 shrink-0"></div> Same promotion / relegation</li>
                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-teal-400/50 shrink-0"></div> Same Champions League path</li>
              </ul>
            </div>
          </div>

          <p className="text-center text-sm font-bold text-primary uppercase tracking-widest mt-1">
            Console players vs console. Mobile players vs mobile. Same rules. Different ecosystems. No cross-platform parity issues.
          </p>
        </div>

        {/* Footer Note */}
        <div className="w-full bg-surface/50 border border-white/5 p-4 rounded-2xl backdrop-blur-md text-center">
          <p className="text-sm md:text-base font-medium text-muted-foreground">
            Starting with <span className="text-white font-bold">EA Sports FC (console first, mobile second)</span>. 
            Future targets, in priority order: <span className="text-white font-bold">NBA 2K, Madden, F1, UFC</span>.
          </p>
        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function SolutionItem({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="flex gap-3 items-start group">
      <div className="mt-1 relative shrink-0">
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-md scale-150 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        {/* <CheckCircle2 className="w-6 h-6 text-primary relative z-10" strokeWidth={2.5} /> */}
      </div>
      <div>
        <h4 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
          <span className="text-primary/80">{icon}</span>
          {title}
        </h4>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {desc}
        </p>
      </div>
    </div>
  );
}

// --- Visual Mockup ---

function LeagueTableMockup() {
  return (
    <div className="w-full max-w-[480px] bg-[#0f172a] rounded-2xl border border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden font-sans relative group">
      {/* Glow effect behind table */}
      <div className="absolute -inset-1 bg-gradient-to-b from-primary/20 via-transparent to-destructive/20 blur-xl opacity-50 z-0"></div>
      
      <div className="relative z-10 bg-[#0f172a]">
        {/* Header */}
        <div className="bg-slate-900 p-4 border-b border-slate-800 flex justify-between items-start">
          <div>
            {/* Device Toggle */}
            <div className="flex bg-slate-800 rounded-lg p-1 mb-3 w-fit border border-slate-700 shadow-inner">
              <div className="px-3 py-1.5 bg-primary text-white text-[10px] font-bold rounded-md flex items-center gap-1.5 shadow-sm">
                <Gamepad2 className="w-3 h-3" /> Console
              </div>
              <div className="px-3 py-1.5 text-slate-400 text-[10px] font-bold rounded-md flex items-center gap-1.5 hover:text-slate-200 transition-colors cursor-pointer">
                <Smartphone className="w-3 h-3" /> Mobile
              </div>
            </div>
            <div className="text-[10px] text-primary font-bold tracking-wider uppercase mb-0.5">Season 4 • Matchday 36</div>
            <h3 className="text-lg font-black text-white uppercase leading-none">Premier Division</h3>
          </div>
          <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-bold border border-primary/20 mt-1">
            LIVE
          </div>
        </div>

        {/* Table */}
        <table className="w-full text-xs text-left">
          <thead className="text-[10px] text-slate-400 uppercase bg-slate-900/50">
            <tr>
              <th className="px-3 py-2 font-medium w-8 text-center">#</th>
              <th className="px-3 py-2 font-medium">Player</th>
              <th className="px-1 py-2 font-medium text-center w-6">P</th>
              <th className="px-1 py-2 font-medium text-center w-6">W</th>
              <th className="px-1 py-2 font-medium text-center w-6">D</th>
              <th className="px-1 py-2 font-medium text-center w-6">L</th>
              <th className="px-3 py-2 font-bold text-white text-center w-10">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {/* Promotion Zone */}
            <tr className="bg-primary/5 hover:bg-primary/10 transition-colors">
              <td className="px-3 py-2.5 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="font-bold text-primary">1</span>
                  <ArrowUp className="w-2.5 h-2.5 text-primary" />
                </div>
              </td>
              <td className="px-3 py-2.5 font-bold text-white flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 shrink-0"></div>
                <span className="truncate max-w-[100px]">AlexHunter99</span>
              </td>
              <td className="px-1 py-2.5 text-center text-slate-300">36</td>
              <td className="px-1 py-2.5 text-center text-slate-300">28</td>
              <td className="px-1 py-2.5 text-center text-slate-300">5</td>
              <td className="px-1 py-2.5 text-center text-slate-300">3</td>
              <td className="px-3 py-2.5 text-center font-black text-primary">89</td>
            </tr>
            <tr className="bg-primary/5 hover:bg-primary/10 transition-colors">
              <td className="px-3 py-2.5 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="font-bold text-primary">2</span>
                  <ArrowUp className="w-2.5 h-2.5 text-primary" />
                </div>
              </td>
              <td className="px-3 py-2.5 font-bold text-white flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-orange-400 to-red-500 shrink-0"></div>
                <span className="truncate max-w-[100px]">ProGamer_FC</span>
              </td>
              <td className="px-1 py-2.5 text-center text-slate-300">36</td>
              <td className="px-1 py-2.5 text-center text-slate-300">27</td>
              <td className="px-1 py-2.5 text-center text-slate-300">6</td>
              <td className="px-1 py-2.5 text-center text-slate-300">3</td>
              <td className="px-3 py-2.5 text-center font-black text-primary">87</td>
            </tr>
            
            {/* Story Callout Row */}
            <tr className="bg-slate-800/80 border-l-2 border-l-accent-purple relative">
              <td className="px-3 py-2.5 text-center font-bold text-slate-400">3</td>
              <td className="px-3 py-2.5 font-bold text-white flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-accent-purple to-pink-500 ring-2 ring-accent-purple ring-offset-1 ring-offset-[#0f172a] shrink-0"></div>
                <span className="truncate max-w-[100px]">JohnDoe_TTV</span>
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-accent-purple text-white text-[9px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shadow-lg animate-bounce">
                  3 pts from promotion!
                </span>
              </td>
              <td className="px-1 py-2.5 text-center text-slate-400">36</td>
              <td className="px-1 py-2.5 text-center text-slate-400">26</td>
              <td className="px-1 py-2.5 text-center text-slate-400">2</td>
              <td className="px-1 py-2.5 text-center text-slate-400">8</td>
              <td className="px-3 py-2.5 text-center font-bold text-white">80</td>
            </tr>

            <tr className="hover:bg-slate-800/50 transition-colors">
              <td className="px-3 py-2 text-center font-bold text-slate-400">...</td>
              <td className="px-3 py-2 font-medium text-slate-500 italic">14 other players</td>
              <td className="px-1 py-2 text-center text-slate-500">-</td>
              <td className="px-1 py-2 text-center text-slate-500">-</td>
              <td className="px-1 py-2 text-center text-slate-500">-</td>
              <td className="px-1 py-2 text-center text-slate-500">-</td>
              <td className="px-3 py-2 text-center font-bold text-slate-500">-</td>
            </tr>

            {/* Relegation Zone */}
            <tr className="bg-destructive/5 hover:bg-destructive/10 transition-colors">
              <td className="px-3 py-2.5 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="font-bold text-destructive">19</span>
                  <ArrowDown className="w-2.5 h-2.5 text-destructive" />
                </div>
              </td>
              <td className="px-3 py-2.5 font-medium text-slate-300 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-slate-700 shrink-0"></div>
                <span className="truncate max-w-[100px]">RageQuitter</span>
              </td>
              <td className="px-1 py-2.5 text-center text-slate-400">36</td>
              <td className="px-1 py-2.5 text-center text-slate-400">5</td>
              <td className="px-1 py-2.5 text-center text-slate-400">4</td>
              <td className="px-1 py-2.5 text-center text-slate-400">27</td>
              <td className="px-3 py-2.5 text-center font-bold text-destructive">19</td>
            </tr>
            <tr className="bg-destructive/5 hover:bg-destructive/10 transition-colors">
              <td className="px-3 py-2.5 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="font-bold text-destructive">20</span>
                  <ArrowDown className="w-2.5 h-2.5 text-destructive" />
                </div>
              </td>
              <td className="px-3 py-2.5 font-medium text-slate-300 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-slate-700 shrink-0"></div>
                <span className="truncate max-w-[100px]">NoDefenseFC</span>
              </td>
              <td className="px-1 py-2.5 text-center text-slate-400">36</td>
              <td className="px-1 py-2.5 text-center text-slate-400">3</td>
              <td className="px-1 py-2.5 text-center text-slate-400">5</td>
              <td className="px-1 py-2.5 text-center text-slate-400">28</td>
              <td className="px-3 py-2.5 text-center font-bold text-destructive">14</td>
            </tr>
          </tbody>
        </table>
        
        {/* Legend */}
        <div className="bg-slate-900/80 p-2.5 border-t border-slate-800 flex gap-4 text-[9px] font-bold uppercase tracking-wider text-slate-400 justify-center">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-primary"></div> Promotion
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-destructive"></div> Relegation
          </div>
        </div>
      </div>
    </div>
  );
}
