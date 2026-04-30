import { 
  CheckCircle2, 
  Trophy, 
  ArrowUpDown, 
  Video, 
  Wallet, 
  ArrowUp, 
  ArrowDown,
  Gamepad2,
  Smartphone,
  Crown,
  Star
} from "lucide-react";

export function SolutionSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-background snap-start shrink-0 py-6">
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

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-center gap-6">
        
        {/* Header */}
        <div className="space-y-2 max-w-4xl text-center mx-auto">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.1]">
            We Bring the Football League System into Gaming
          </h2>
          <p className="text-base md:text-lg font-bold text-primary tracking-widest leading-relaxed">
            The structure millions understand. The drama they crave. Real rewards, verifiable integrity.<br/>
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full mt-2">
          
          {/* Left Column: Solutions (6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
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
                title="Live Stream Verification"
                desc="Every paid match streams to Twitch/YouTube, bound by a unique code."
              />
              <SolutionItem
                icon={<Wallet className="w-5 h-5" />}
                title="Wallet-Backed Rewards"
                desc="Top finishers earn cash payouts and tradeable promotional cards."
              />
            </div>
          </div>

          {/* Right Column: Visual Mockup (6 cols) */}
          <div className="lg:col-span-6 relative flex justify-center items-center">
            
            {/* Elite Card (Floating behind left) */}
            <div className="absolute -left-4 top-10 z-0 animate-[bounce_6s_ease-in-out_infinite]">
              <PromoCard type="elite" className="-rotate-12 opacity-80 hover:opacity-100 hover:z-20" />
            </div>

            {/* League Table (Center) */}
            <div className="relative z-10">
              <LeagueTableMockup />
            </div>

            {/* Champions League Card (Floating behind right) */}
            <div className="absolute -right-4 bottom-10 z-0 animate-[bounce_7s_ease-in-out_infinite_reverse]">
              <PromoCard type="champions" className="rotate-12 opacity-80 hover:opacity-100 hover:z-20" />
            </div>

          </div>
        </div>

        {/* Bottom: Compact Two Ecosystems Panel */}
        <div className="w-full mt-2">
          <div className="bg-surface/30 border border-white/10 rounded-2xl p-4 backdrop-blur-md flex flex-col gap-3 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-center gap-4 text-center mb-1">
              <div className="h-px bg-white/10 flex-1"></div>
              <h3 className="text-sm font-black text-white uppercase tracking-widest">
                One League System. Two Ecosystems.
              </h3>
              <div className="h-px bg-white/10 flex-1"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 divide-y md:divide-y-0 md:divide-x divide-white/10">
              {/* Console */}
              <div className="flex items-center justify-between md:pr-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/20 rounded-lg border border-primary/20"><Gamepad2 className="w-5 h-5 text-primary" /></div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase">Console League</h4>
                    <p className="text-xs text-slate-400">EA Sports FC (PS5, Xbox, PC)</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-xs font-bold text-primary">$10–100 / Season</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Premium Tier</span>
                </div>
              </div>

              {/* Mobile */}
              <div className="flex items-center justify-between md:pl-4 pt-4 md:pt-0">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-400/10 rounded-lg border border-teal-400/20"><Smartphone className="w-5 h-5 text-teal-400" /></div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase">Mobile League</h4>
                    <p className="text-xs text-slate-400">EA Sports FC Mobile</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-xs font-bold text-teal-400">$5–25 / Season</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Mass Market</span>
                </div>
              </div>
            </div>

            {/* Shared Features */}
            {/* <div className="mt-2 pt-3 border-t border-white/5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Same 4-Tier Pyramid</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Same Promotion/Relegation</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Same Champions League Path</span>
            </div> */}
          </div>
        </div>

        {/* Footer Note */}
        <div className="text-center mt-2">
          <p className="text-xs text-muted-foreground font-medium">
            Starting with <span className="text-white font-bold">EA Sports FC (console first, mobile second)</span>. 
            Future targets: <span className="text-white font-bold">NBA 2K, Madden, F1, UFC</span>.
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
        <div className="relative z-10 p-1.5 bg-surface border border-white/10 rounded-lg text-primary">
          {icon}
        </div>
      </div>
      <div>
        <h4 className="text-sm md:text-base font-bold text-white mb-1">
          {title}
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {desc}
        </p>
      </div>
    </div>
  );
}

// --- Visual Mockup ---

function PromoCard({ type, className }: { type: 'champions' | 'elite', className?: string }) {
  const isChampions = type === 'champions';
  
  return (
    <div className={`w-28 h-40 rounded-xl p-0.5 shadow-2xl backdrop-blur-sm transition-transform hover:scale-105 cursor-pointer ${className}`}>
      {/* Animated gradient border */}
      <div className={`absolute inset-0 rounded-xl opacity-50 ${isChampions ? 'bg-gradient-to-br from-yellow-300 via-yellow-600 to-yellow-900' : 'bg-gradient-to-br from-purple-400 via-pink-500 to-red-500'}`}></div>
      
      {/* Inner Card */}
      <div className="relative w-full h-full bg-[#0f172a]/90 rounded-[10px] overflow-hidden flex flex-col items-center justify-between p-2">
        {/* Top Header */}
        <div className="w-full flex justify-between items-start">
          <div className={`text-[8px] font-black uppercase tracking-widest ${isChampions ? 'text-yellow-400' : 'text-purple-400'}`}>
            {isChampions ? 'UCL' : 'ELITE'}
          </div>
          <div className={`w-4 h-4 rounded-full flex items-center justify-center bg-white/10 ${isChampions ? 'text-yellow-400' : 'text-purple-400'}`}>
            {isChampions ? <Star className="w-2.5 h-2.5" /> : <Crown className="w-2.5 h-2.5" />}
          </div>
        </div>

        {/* Center Graphic */}
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className={`absolute inset-0 blur-md opacity-50 ${isChampions ? 'bg-yellow-500' : 'bg-purple-500'}`}></div>
          <div className={`relative z-10 w-full h-full rounded-full border-2 flex items-center justify-center ${isChampions ? 'border-yellow-400/50 bg-yellow-400/10' : 'border-purple-400/50 bg-purple-400/10'}`}>
            <span className={`font-black text-lg ${isChampions ? 'text-yellow-400' : 'text-purple-400'}`}>99</span>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="w-full text-center">
          <div className="text-[7px] text-slate-400 uppercase font-bold mb-0.5">Promo Card</div>
          <div className={`text-[9px] font-black uppercase ${isChampions ? 'text-yellow-500' : 'text-pink-500'}`}>
            Tradeable
          </div>
        </div>
      </div>
    </div>
  );
}

function LeagueTableMockup() {
  return (
    <div className="w-full max-w-[420px] bg-[#0f172a] rounded-2xl border border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden font-sans relative group">
      {/* Glow effect behind table */}
      <div className="absolute -inset-1 bg-gradient-to-b from-primary/20 via-transparent to-destructive/20 blur-xl opacity-50 z-0"></div>
      
      <div className="relative z-10 bg-[#0f172a]">
        {/* Header */}
        <div className="bg-slate-900 p-3 border-b border-slate-800 flex justify-between items-start">
          <div>
            {/* Device Toggle */}
            <div className="flex bg-slate-800 rounded-lg p-1 mb-2 w-fit border border-slate-700 shadow-inner">
              <div className="px-2 py-1 bg-primary text-white text-[9px] font-bold rounded-md flex items-center gap-1 shadow-sm">
                <Gamepad2 className="w-3 h-3" /> Console
              </div>
              <div className="px-2 py-1 text-slate-400 text-[9px] font-bold rounded-md flex items-center gap-1 hover:text-slate-200 transition-colors cursor-pointer">
                <Smartphone className="w-3 h-3" /> Mobile
              </div>
            </div>
            <div className="text-[9px] text-primary font-bold tracking-wider uppercase mb-0.5">Season 4 • Matchday 36</div>
            <h3 className="text-base font-black text-white uppercase leading-none">Premier Division</h3>
          </div>
          <div className="bg-primary/10 text-primary px-2 py-1 rounded-full text-[9px] font-bold border border-primary/20 mt-1">
            LIVE
          </div>
        </div>

        {/* Table */}
        <table className="w-full text-[11px] text-left">
          <thead className="text-[9px] text-slate-400 uppercase bg-slate-900/50">
            <tr>
              <th className="px-2 py-1.5 font-medium w-8 text-center">#</th>
              <th className="px-2 py-1.5 font-medium">Player</th>
              <th className="px-1 py-1.5 font-medium text-center w-6">P</th>
              <th className="px-1 py-1.5 font-medium text-center w-6">W</th>
              <th className="px-1 py-1.5 font-medium text-center w-6">D</th>
              <th className="px-1 py-1.5 font-medium text-center w-6">L</th>
              <th className="px-2 py-1.5 font-bold text-white text-center w-8">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {/* Promotion Zone */}
            <tr className="bg-primary/5 hover:bg-primary/10 transition-colors">
              <td className="px-2 py-2 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="font-bold text-primary">1</span>
                  <ArrowUp className="w-2 h-2 text-primary" />
                </div>
              </td>
              <td className="px-2 py-2 font-bold text-white flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 shrink-0"></div>
                <span className="truncate max-w-[90px]">AlexHunter99</span>
              </td>
              <td className="px-1 py-2 text-center text-slate-300">36</td>
              <td className="px-1 py-2 text-center text-slate-300">28</td>
              <td className="px-1 py-2 text-center text-slate-300">5</td>
              <td className="px-1 py-2 text-center text-slate-300">3</td>
              <td className="px-2 py-2 text-center font-black text-primary">89</td>
            </tr>
            
            {/* Story Callout Row */}
            <tr className="bg-slate-800/80 border-l-2 border-l-accent-purple relative">
              <td className="px-2 py-2 text-center font-bold text-slate-400">2</td>
              <td className="px-2 py-2 font-bold text-white flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-gradient-to-br from-accent-purple to-pink-500 ring-2 ring-accent-purple ring-offset-1 ring-offset-[#0f172a] shrink-0"></div>
                <span className="truncate max-w-[90px]">JohnDoe_TTV</span>
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-accent-purple text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap shadow-lg animate-bounce">
                  3 pts from title!
                </span>
              </td>
              <td className="px-1 py-2 text-center text-slate-400">36</td>
              <td className="px-1 py-2 text-center text-slate-400">26</td>
              <td className="px-1 py-2 text-center text-slate-400">2</td>
              <td className="px-1 py-2 text-center text-slate-400">8</td>
              <td className="px-2 py-2 text-center font-bold text-white">80</td>
            </tr>

            <tr className="hover:bg-slate-800/50 transition-colors">
              <td className="px-2 py-1.5 text-center font-bold text-slate-400">...</td>
              <td className="px-2 py-1.5 font-medium text-slate-500 italic">16 other players</td>
              <td className="px-1 py-1.5 text-center text-slate-500">-</td>
              <td className="px-1 py-1.5 text-center text-slate-500">-</td>
              <td className="px-1 py-1.5 text-center text-slate-500">-</td>
              <td className="px-1 py-1.5 text-center text-slate-500">-</td>
              <td className="px-2 py-1.5 text-center font-bold text-slate-500">-</td>
            </tr>

            {/* Relegation Zone */}
            <tr className="bg-destructive/5 hover:bg-destructive/10 transition-colors">
              <td className="px-2 py-2 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="font-bold text-destructive">19</span>
                  <ArrowDown className="w-2 h-2 text-destructive" />
                </div>
              </td>
              <td className="px-2 py-2 font-medium text-slate-300 flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-slate-700 shrink-0"></div>
                <span className="truncate max-w-[90px]">RageQuitter</span>
              </td>
              <td className="px-1 py-2 text-center text-slate-400">36</td>
              <td className="px-1 py-2 text-center text-slate-400">5</td>
              <td className="px-1 py-2 text-center text-slate-400">4</td>
              <td className="px-1 py-2 text-center text-slate-400">27</td>
              <td className="px-2 py-2 text-center font-bold text-destructive">19</td>
            </tr>
            <tr className="bg-destructive/5 hover:bg-destructive/10 transition-colors">
              <td className="px-2 py-2 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="font-bold text-destructive">20</span>
                  <ArrowDown className="w-2 h-2 text-destructive" />
                </div>
              </td>
              <td className="px-2 py-2 font-medium text-slate-300 flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-slate-700 shrink-0"></div>
                <span className="truncate max-w-[90px]">NoDefenseFC</span>
              </td>
              <td className="px-1 py-2 text-center text-slate-400">36</td>
              <td className="px-1 py-2 text-center text-slate-400">3</td>
              <td className="px-1 py-2 text-center text-slate-400">5</td>
              <td className="px-1 py-2 text-center text-slate-400">28</td>
              <td className="px-2 py-2 text-center font-bold text-destructive">14</td>
            </tr>
          </tbody>
        </table>
        
        {/* Legend */}
        <div className="bg-slate-900/80 p-2 border-t border-slate-800 flex gap-4 text-[8px] font-bold uppercase tracking-wider text-slate-400 justify-center">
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
