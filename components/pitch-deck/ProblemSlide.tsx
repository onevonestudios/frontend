import { XCircle, AlertTriangle, MessageSquare, Table, Smartphone, Gamepad2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProblemSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Darker background with subtle red/orange radial gradient for urgency */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--destructive)/0.08),transparent_60%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--accent-coral)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-6">
        
        {/* Header & Sub-headline */}
        <div className="space-y-4 mt-2">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Millions Compete.<br />
            <span className="text-muted-foreground">The System Around Them Is Still Amateur.</span>
          </h2>
          <p className="text-base md:text-lg text-slate-300 font-medium max-w-4xl leading-relaxed">
            EA SPORTS FC reaches a global community of football gamers across console, PC, and mobile — yet there is no purpose-built league infrastructure for serious 1v1 players outside EA&apos;s own ranked modes.
          </p>
        </div>

        {/* Two Columns: Problems & Chaos/Sources */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1">
          
          {/* Left Column: Problems (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <ProblemItem
              title="No Real Structure"
              desc="Competition lives in ranked queues, Discord groups, and manual spreadsheets. There is no recurring season, no standings persistence, no career arc."
            />
            <ProblemItem
              title="No True Progression"
              desc="Players chase ranks that reset and rarely translate into leagues, promotions, or status outside the game client."
            />
            <ProblemItem
              title="No Trusted Rewards"
              desc="Paid play needs identity, verification, dispute resolution, and live proof before it scales. Most existing communities cannot enforce any of these."
            />
          </div>

          {/* Right Column: Visual Chaos & Sources (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6 h-full justify-center relative">
            {/* Visual Chaos (Scaled down slightly to fit sources) */}
            <div className="relative h-[220px] w-full hidden md:block">
              <DiscordMockup className="absolute top-0 right-0 rotate-6 z-20 scale-90 origin-top-right" />
              <SpreadsheetMockup className="absolute bottom-0 left-0 -rotate-3 z-30 scale-90 origin-bottom-left" />
              <ForumMockup className="absolute top-10 left-4 -rotate-12 z-10 opacity-70 blur-[1px] scale-75" />
            </div>

            {/* Sourced Market Context */}
            <div className="bg-surface/60 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-lg mt-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" /> Market Context
              </h4>
              <ul className="space-y-2.5">
                <SourceItem text="EA SPORTS FC 24 reached 14.5M+ active accounts in its first month of launch on console and premium PC." source="EA, Q2 FY24 earnings, Nov 2023" />
                <SourceItem text="EA SPORTS FC Mobile launched into a pre-existing community of 100M+ active mobile users." source="EA press release, Sept 2023" />
                <SourceItem text="Africa's gaming market reached an estimated 349M gamers in 2024, ~87% mobile-first." source="Carry1st × Newzoo, 2024" />
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Section: Mobile Dimension & The Gap */}
        <div className="flex flex-col gap-4 mt-2">
          
          {/* Mobile Dimension Callout */}
          <div className="w-full bg-surface/40 border border-white/10 rounded-2xl p-5 md:p-6 backdrop-blur-md shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-destructive"></div>
            
            <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-black text-white uppercase tracking-wider mb-1">
                  The Gap Is Bigger On Mobile.
                </h3>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">
                  Same passion. Same gap on both surfaces.
                </p>
              </div>

              <div className="flex-[2] grid grid-cols-2 gap-4 w-full">
                {/* Console Side */}
                <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-slate-300 mb-1">
                    <Gamepad2 className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">Console / PC</span>
                  </div>
                  <ul className="text-[10px] text-slate-400 font-medium leading-snug space-y-1">
                    <li>• Multi-million competitive base</li>
                    <li>• EA FC on PS5, Xbox, PC</li>
                    <li>• Rank grind, no season carry</li>
                    <li className="text-destructive/80 font-bold">• No native cash competition layer</li>
                  </ul>
                </div>

                {/* Mobile Side */}
                <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex flex-col gap-1.5 relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 w-16 h-16 bg-primary/10 blur-xl rounded-full"></div>
                  <div className="flex items-center gap-2 text-primary mb-1 relative z-10">
                    <Smartphone className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">Mobile</span>
                  </div>
                  <ul className="text-[10px] text-slate-400 font-medium leading-snug space-y-1 relative z-10">
                    <li>• Multi-million competitive base</li>
                    <li>• EA Sports FC Mobile (iOS & Android)</li>
                    <li>• Rank grind, no season carry</li>
                    <li className="text-destructive/80 font-bold">• No native structured leagues at all</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* The Gap */}
          <div className="w-full bg-gradient-to-r from-accent-purple/10 via-destructive/10 to-accent-coral/10 border border-white/10 p-4 rounded-xl backdrop-blur-md text-center shadow-lg">
            <p className="text-base md:text-lg font-bold uppercase tracking-widest text-white">
              <span className="text-destructive mr-2">THE GAP:</span>
              Football culture has no native competitive infrastructure on either surface. We are building it.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}

// --- Helper Components ---

function ProblemItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex gap-4 items-start group">
      <XCircle 
        className="w-6 h-6 md:w-8 md:h-8 text-destructive shrink-0 mt-1 transition-transform group-hover:scale-110 group-hover:text-accent-coral" 
        strokeWidth={2} 
      />
      <div>
        <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-wide mb-1 drop-shadow-sm">
          {title}
        </h3>
        <p className="text-sm md:text-base text-muted-foreground leading-relaxed font-medium">
          {desc}
        </p>
      </div>
    </div>
  );
}

function SourceItem({ text, source }: { text: string; source: string }) {
  return (
    <li className="text-[10px] leading-snug">
      <span className="text-slate-300 font-medium">{text}</span>
      <span className="text-slate-500 italic ml-1">(Source: {source})</span>
    </li>
  );
}

// --- Visual Chaos Mockups ---

function DiscordMockup({ className }: { className?: string }) {
  return (
    <div className={cn("bg-[#36393f] text-[#dcddde] p-4 rounded-xl shadow-2xl w-72 font-sans border border-[#202225] transition-transform hover:scale-105 hover:z-50", className)}>
      <div className="font-bold text-white mb-3 border-b border-[#202225] pb-2 flex items-center gap-2 text-sm">
        <span className="text-gray-400 text-lg">#</span> tournament-disputes
      </div>
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="w-8 h-8 rounded-full bg-red-500 shrink-0 flex items-center justify-center text-white font-bold text-xs">P</div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-white text-xs">ProGamer99</span> 
              <span className="text-[9px] text-gray-400">Today at 2:14 PM</span>
            </div>
            <p className="text-xs mt-0.5">Bro he disconnected at 85&apos; when I was up 2-1!! Admin help!</p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-500 shrink-0 flex items-center justify-center text-white font-bold text-xs">A</div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-[#eb459e] text-xs">Admin_Dave</span> 
              <span className="text-[9px] text-gray-400">Today at 4:30 PM</span>
            </div>
            <p className="text-xs mt-0.5">Do you have video proof? Otherwise we have to replay the whole match.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpreadsheetMockup({ className }: { className?: string }) {
  return (
    <div className={cn("bg-white text-black p-3 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.5)] w-[300px] text-[10px] font-sans border border-gray-300 transition-transform hover:scale-105 hover:z-50", className)}>
      <div className="flex bg-[#107c41] text-white font-bold p-1.5 mb-2 rounded-sm items-center gap-1.5 text-xs">
        <Table className="w-3 h-3" /> Group Stage Results.xlsx
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 p-1.5 text-left">Player</th>
            <th className="border border-gray-300 p-1.5 text-center">Pts</th>
            <th className="border border-gray-300 p-1.5 text-center">GD</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-gray-300 p-1.5 font-medium">xX_Sniper_Xx</td>
            <td className="border border-gray-300 p-1.5 text-center">9</td>
            <td className="border border-gray-300 p-1.5 text-center text-green-600">+4</td>
          </tr>
          <tr className="bg-gray-50">
            <td className="border border-gray-300 p-1.5 font-medium">FIFA_King99</td>
            <td className="border border-gray-300 p-1.5 text-center">6</td>
            <td className="border border-gray-300 p-1.5 text-center">+1</td>
          </tr>
          <tr>
            <td className="border border-gray-300 p-1.5 font-medium">Guest1234</td>
            <td className="border border-gray-300 p-1.5 text-center bg-red-100 text-red-600 font-bold">?</td>
            <td className="border border-gray-300 p-1.5 text-center bg-red-100 text-red-600 font-bold">?</td>
          </tr>
        </tbody>
      </table>
      <div className="text-red-600 mt-2 font-bold flex items-center gap-1 bg-red-50 p-1.5 rounded border border-red-200">
        <AlertTriangle className="w-3 h-3" /> Error: Circular Reference in D4
      </div>
    </div>
  );
}

function ForumMockup({ className }: { className?: string }) {
  return (
    <div className={cn("bg-[#1a1a1b] text-[#d7dadc] p-3 rounded-md shadow-2xl w-72 text-xs border border-[#343536] font-sans transition-transform hover:scale-105 hover:z-50", className)}>
      <div className="text-[10px] text-gray-400 mb-1.5 flex items-center gap-1.5">
        <div className="w-4 h-4 rounded-full bg-orange-500"></div>
        r/FifaTournaments • Posted by u/AngryPlayer 5h ago
      </div>
      <div className="font-bold text-white text-sm mb-1.5 leading-snug">Still haven&apos;t received my prize money from last weekend?</div>
      <p className="text-xs text-gray-300 mb-3">The TO is ignoring my DMs and the discord server got deleted. Anyone else having this issue or did I just get scammed?</p>
      <div className="flex gap-3 text-[10px] text-gray-400 font-bold bg-[#272729] p-1.5 rounded w-fit">
        <span className="flex items-center gap-1 text-orange-500">⬆ 245</span>
        <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> 89 Comments</span>
      </div>
    </div>
  );
}
