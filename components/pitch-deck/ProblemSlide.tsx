import { XCircle, AlertTriangle, MessageSquare, Table, Smartphone, Gamepad2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProblemSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Darker background with subtle red/orange radial gradient for urgency */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--destructive)/0.08),transparent_60%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--accent-coral)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-between gap-8">
        {/* Header & Callout */}
        <div className="space-y-6 max-w-5xl mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Millions Compete.<br />
            <span className="text-muted-foreground">The System Around Them Is Still Amateur.</span>
          </h2>
          
          <div className="inline-block bg-destructive/10 border border-destructive/30 px-6 py-4 rounded-xl shadow-[0_0_30px_hsl(var(--destructive)/0.15)] backdrop-blur-sm">
            <p className="text-xl md:text-2xl font-medium text-white flex items-center flex-wrap gap-x-3">
              <span className="text-4xl md:text-5xl font-black text-destructive tracking-tighter drop-shadow-md">
                100M+
              </span>
              <span>players grind EA Sports FC daily with football passion.</span>
            </p>
            <p className="text-sm md:text-base text-destructive/80 font-bold uppercase tracking-widest mt-2">
              On console. On mobile. The problem is the same on both.
            </p>
          </div>
        </div>

        {/* Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center flex-1">
          {/* Left Column: Problems */}
          <div className="space-y-8">
            <ProblemItem
              title="No Real Structure"
              desc="Competition lives in ranked queues, Discord groups, and manual spreadsheets."
            />
            <ProblemItem
              title="No True Progression"
              desc="Players chase numbers that rarely become leagues, promotions, or status."
            />
            <ProblemItem
              title="No Trusted Rewards"
              desc="Paid play needs verification, dispute resolution, and live proof before it scales."
            />
          </div>

          {/* Right Column: Visual Chaos */}
          <div className="relative h-[350px] w-full hidden md:block">
            <DiscordMockup className="absolute top-0 right-4 rotate-6 z-20" />
            <SpreadsheetMockup className="absolute bottom-4 left-0 -rotate-3 z-30" />
            <ForumMockup className="absolute top-20 left-10 -rotate-12 z-10 opacity-70 blur-[1px]" />
          </div>
        </div>

        {/* NEW: Mobile/Console Split Callout */}
        <div className="w-full bg-surface/40 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-md shadow-2xl relative overflow-hidden mt-4">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-destructive"></div>
          
          <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="flex-1 space-y-2">
              <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider">
                And It&apos;s Bigger Than Console Alone.
              </h3>
              <p className="text-sm md:text-base text-slate-400 font-medium">
                Same passion. Same problem. 65M+ players. Zero competitive infrastructure.
              </p>
            </div>

            <div className="flex-1 grid grid-cols-2 gap-4 w-full">
              {/* Console Side */}
              <div className="bg-black/30 border border-white/5 rounded-xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-slate-300 mb-1">
                  <Gamepad2 className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-widest">Console / PC</span>
                </div>
                <div className="text-2xl font-black text-white">15M</div>
                <div className="text-[10px] text-slate-400 font-medium leading-tight">
                  competitive players<br/>
                  EA FC on PS5, Xbox, PC<br/>
                  <span className="text-destructive/80 font-bold">No cash rewards</span>
                </div>
              </div>

              {/* Mobile Side */}
              <div className="bg-black/30 border border-white/5 rounded-xl p-4 flex flex-col gap-2 relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-16 h-16 bg-primary/10 blur-xl rounded-full"></div>
                <div className="flex items-center gap-2 text-primary mb-1 relative z-10">
                  <Smartphone className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-widest">Mobile</span>
                </div>
                <div className="text-2xl font-black text-white relative z-10">50M+</div>
                <div className="text-[10px] text-slate-400 font-medium leading-tight relative z-10">
                  monthly active players<br/>
                  EA Sports FC Mobile<br/>
                  <span className="text-destructive/80 font-bold">Zero structured leagues</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The Gap */}
        <div className="w-full bg-gradient-to-r from-accent-purple/10 via-destructive/10 to-accent-coral/10 border border-white/10 p-5 md:p-6 rounded-2xl backdrop-blur-md text-center shadow-2xl">
          <p className="text-lg md:text-xl lg:text-2xl font-bold uppercase tracking-widest text-white">
            <span className="text-destructive mr-3">THE GAP:</span>
            Football passion has no native competitive infrastructure — on console OR mobile.
          </p>
        </div>
      </div>
    </section>
  );
}

function ProblemItem({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex gap-5 items-start group">
      <XCircle 
        className="w-8 h-8 md:w-10 md:h-10 text-destructive shrink-0 mt-1 transition-transform group-hover:scale-110 group-hover:text-accent-coral" 
        strokeWidth={2} 
      />
      <div>
        <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wide mb-2 drop-shadow-sm">
          {title}
        </h3>
        <p className="text-base md:text-lg text-muted-foreground leading-relaxed font-medium">
          {desc}
        </p>
      </div>
    </div>
  );
}

// --- Visual Chaos Mockups ---

function DiscordMockup({ className }: { className?: string }) {
  return (
    <div className={cn("bg-[#36393f] text-[#dcddde] p-5 rounded-xl shadow-2xl w-80 font-sans border border-[#202225] transition-transform hover:scale-105 hover:z-50", className)}>
      <div className="font-bold text-white mb-4 border-b border-[#202225] pb-3 flex items-center gap-2">
        <span className="text-gray-400 text-xl">#</span> tournament-disputes
      </div>
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-red-500 shrink-0 flex items-center justify-center text-white font-bold">P</div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-white text-sm">ProGamer99</span> 
              <span className="text-[10px] text-gray-400">Today at 2:14 PM</span>
            </div>
            <p className="text-sm mt-1">Bro he disconnected at 85&apos; when I was up 2-1!! Admin help!</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-500 shrink-0 flex items-center justify-center text-white font-bold">A</div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-[#eb459e] text-sm">Admin_Dave</span> 
              <span className="text-[10px] text-gray-400">Today at 4:30 PM</span>
            </div>
            <p className="text-sm mt-1">Do you have video proof? Otherwise we have to replay the whole match.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpreadsheetMockup({ className }: { className?: string }) {
  return (
    <div className={cn("bg-white text-black p-4 rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.5)] w-[340px] text-xs font-sans border border-gray-300 transition-transform hover:scale-105 hover:z-50", className)}>
      <div className="flex bg-[#107c41] text-white font-bold p-2 mb-3 rounded-sm items-center gap-2">
        <Table className="w-4 h-4" /> Group Stage Results.xlsx
      </div>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 p-2 text-left">Player</th>
            <th className="border border-gray-300 p-2 text-center">Pts</th>
            <th className="border border-gray-300 p-2 text-center">GD</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-gray-300 p-2 font-medium">xX_Sniper_Xx</td>
            <td className="border border-gray-300 p-2 text-center">9</td>
            <td className="border border-gray-300 p-2 text-center text-green-600">+4</td>
          </tr>
          <tr className="bg-gray-50">
            <td className="border border-gray-300 p-2 font-medium">FIFA_King99</td>
            <td className="border border-gray-300 p-2 text-center">6</td>
            <td className="border border-gray-300 p-2 text-center">+1</td>
          </tr>
          <tr>
            <td className="border border-gray-300 p-2 font-medium">Guest1234</td>
            <td className="border border-gray-300 p-2 text-center bg-red-100 text-red-600 font-bold">?</td>
            <td className="border border-gray-300 p-2 text-center bg-red-100 text-red-600 font-bold">?</td>
          </tr>
        </tbody>
      </table>
      <div className="text-red-600 mt-3 font-bold flex items-center gap-1 bg-red-50 p-2 rounded border border-red-200">
        <AlertTriangle className="w-4 h-4" /> Error: Circular Reference in D4
      </div>
    </div>
  );
}

function ForumMockup({ className }: { className?: string }) {
  return (
    <div className={cn("bg-[#1a1a1b] text-[#d7dadc] p-4 rounded-md shadow-2xl w-80 text-sm border border-[#343536] font-sans transition-transform hover:scale-105 hover:z-50", className)}>
      <div className="text-xs text-gray-400 mb-2 flex items-center gap-2">
        <div className="w-5 h-5 rounded-full bg-orange-500"></div>
        r/FifaTournaments • Posted by u/AngryPlayer 5h ago
      </div>
      <div className="font-bold text-white text-base mb-2 leading-snug">Still haven&apos;t received my prize money from last weekend?</div>
      <p className="text-sm text-gray-300 mb-4">The TO is ignoring my DMs and the discord server got deleted. Anyone else having this issue or did I just get scammed?</p>
      <div className="flex gap-4 text-xs text-gray-400 font-bold bg-[#272729] p-2 rounded w-fit">
        <span className="flex items-center gap-1 text-orange-500">⬆ 245</span>
        <span className="flex items-center gap-1"><MessageSquare className="w-4 h-4" /> 89 Comments</span>
      </div>
    </div>
  );
}
