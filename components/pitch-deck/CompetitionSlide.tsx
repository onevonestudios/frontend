import { 
  CheckCircle2, 
  X, 
  AlertTriangle, 
  Trophy,
  Crown,
  CreditCard,
  Globe2,
  CalendarDays,
  Smartphone
} from "lucide-react";

export function CompetitionSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.05),transparent_60%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-center gap-8">
        
        {/* Header */}
        <div className="text-center space-y-2 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Brackets Are Events. We Run the Season.
          </h2>
          <p className="text-xl md:text-2xl font-bold text-primary uppercase tracking-widest">
            And We&apos;re the Only Platform That Runs a <span className="text-amber-400">Champions League.</span>
          </p>
        </div>

        {/* Main Content: Split Layout */}
        <div className="flex flex-col lg:flex-row gap-6 items-stretch w-full flex-1">
          
          {/* LEFT: Competitive Matrix (Takes up more space) */}
          <div className="flex-[3] flex flex-col">
            <div className="w-full bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl h-full flex flex-col">
              
              {/* Table Header */}
              <div className="grid grid-cols-5 gap-2 p-4 bg-white/5 border-b border-white/10">
                <div className="col-span-1"></div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-[0_0_15px_hsl(var(--primary)/0.5)] mb-1">
                    <Trophy className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-black text-white uppercase tracking-wider">oneVone</span>
                  <span className="text-[9px] font-bold text-primary uppercase tracking-widest">(Console+Mobile)</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1 opacity-80">
                  <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center mb-1">
                    <span className="text-xs font-black text-slate-300">ACGL</span>
                  </div>
                  <span className="text-sm font-black text-slate-300 uppercase tracking-wider">ACGL</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">(African CGL)</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1 opacity-80">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center mb-1">
                    <span className="text-xs font-black text-slate-400">EA</span>
                  </div>
                  <span className="text-sm font-black text-slate-300 uppercase tracking-wider">EA Ranked</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Mode</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1 opacity-80">
                  <div className="w-8 h-8 rounded-lg bg-[#5865F2]/20 flex items-center justify-center mb-1">
                    <span className="text-xs font-black text-[#5865F2]">DC</span>
                  </div>
                  <span className="text-sm font-black text-slate-300 uppercase tracking-wider">Discord</span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Leagues</span>
                </div>
              </div>

              {/* Table Body */}
              <div className="flex flex-col divide-y divide-white/5 flex-1">
                
                <MatrixRow 
                  feature="Season Structure"
                  onevone={{ type: 'check', text: "Full pyramid + Champions League" }}
                  acgl={{ type: 'x', text: "Weekly cups only — no tables" }}
                  ea={{ type: 'x', text: "Rank grind only" }}
                  discord={{ type: 'warning', text: "Manual spreadsheet" }}
                />
                
                <MatrixRow 
                  feature="Champions League"
                  onevone={{ type: 'check', text: "Sponsored (B2B prizes, no buy-in)" }}
                  acgl={{ type: 'x', text: "None" }}
                  ea={{ type: 'x', text: "None" }}
                  discord={{ type: 'x', text: "None" }}
                />
                
                <MatrixRow 
                  feature="Promotional Cards"
                  onevone={{ type: 'check', text: "Top 4 earn tradeable assets" }}
                  acgl={{ type: 'x', text: "None" }}
                  ea={{ type: 'x', text: "None" }}
                  discord={{ type: 'x', text: "None" }}
                />
                
                <MatrixRow 
                  feature="Mobile Leagues"
                  onevone={{ type: 'check', text: "Dedicated mobile ecosystem" }}
                  acgl={{ type: 'warning', text: "Weekly cups (9-50 entries)" }}
                  ea={{ type: 'x', text: "None" }}
                  discord={{ type: 'x', text: "Console only" }}
                />
                
                <MatrixRow 
                  feature="Cash Prizes"
                  onevone={{ type: 'check', text: "Real cash (entry fee model)" }}
                  acgl={{ type: 'warning', text: "R1k-R5k + virtual Embers" }}
                  ea={{ type: 'x', text: "Cosmetics" }}
                  discord={{ type: 'warning', text: "Sometimes" }}
                />
                
                <MatrixRow 
                  feature="Trust/Verification"
                  onevone={{ type: 'check', text: "Stream-bound match code" }}
                  acgl={{ type: 'x', text: "Screenshot only, manual admin" }}
                  ea={{ type: 'check', text: "Official" }}
                  discord={{ type: 'x', text: "Disputes common" }}
                />
                
                <MatrixRow 
                  feature="Brand Revenue"
                  onevone={{ type: 'check', text: "B2B Champions League + B2C" }}
                  acgl={{ type: 'check', text: "B2B only (no B2C entry layer)" }}
                  ea={{ type: 'x', text: "None" }}
                  discord={{ type: 'x', text: "None" }}
                />
                
                <MatrixRow 
                  feature="Geographic Focus"
                  onevone={{ type: 'check', text: "Nigeria, West Africa, SEA, LATAM" }}
                  acgl={{ type: 'x', text: "South Africa only" }}
                  ea={{ type: 'x', text: "Global but no Africa focus" }}
                  discord={{ type: 'x', text: "Console dominant" }}
                />
                
                <MatrixRow 
                  feature="Player Lock-in"
                  onevone={{ type: 'check', text: "High (cards + tables + market)" }}
                  acgl={{ type: 'x', text: "Zero (fresh cup each week)" }}
                  ea={{ type: 'x', text: "Low" }}
                  discord={{ type: 'x', text: "Low" }}
                />

              </div>
            </div>
          </div>

          {/* RIGHT: Champions League Callout */}
          <div className="flex-[1.5] flex flex-col">
            <div className="bg-gradient-to-b from-amber-500/10 to-primary/10 border border-amber-500/30 rounded-3xl p-6 h-full flex flex-col relative overflow-hidden shadow-[0_0_30px_rgba(251,191,36,0.1)]">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 blur-3xl rounded-full"></div>
              
              <div className="flex items-center gap-3 mb-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 border border-amber-500/30">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-widest leading-tight">The oneVone</h3>
                  <h3 className="text-xl font-black text-white uppercase tracking-wider leading-tight">Champions League</h3>
                </div>
              </div>

              <div className="text-[10px] font-bold bg-amber-500 text-black px-2 py-1 rounded w-fit uppercase tracking-widest mb-4 relative z-10">
                The B2B Layer
              </div>

              <div className="space-y-4 text-sm text-slate-300 font-medium relative z-10 flex-1">
                <p>
                  Every season, the top 4 players in each Elite tier division automatically qualify. 
                  <strong className="text-white"> Top 16 Elite players total. No buy-in required.</strong>
                </p>
                <p>
                  The Champions League is fully sponsored. Brands (Red Bull, Toyota, sports orgs) pay oneVone to run the Champions League under their name. 
                  <strong className="text-amber-400"> Prize pool comes from sponsorship, not player fees.</strong>
                </p>
                <div className="bg-black/30 p-3 rounded-xl border border-white/5">
                  <p className="text-white font-bold text-xs uppercase tracking-wider mb-1">Dual Revenue Model</p>
                  <p className="text-xs">This is the B2B revenue layer. Leagues are B2C. Two completely separate revenue streams. One platform.</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-amber-500/20 relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-4 h-4 text-primary" />
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">Promotional Cards</h4>
                </div>
                <p className="text-xs text-slate-300 font-medium mb-2">
                  Top 4 finishers earn tradeable promotional cards.
                </p>
                <ul className="text-xs text-slate-400 space-y-1 mb-3">
                  <li>→ <strong className="text-white">Used:</strong> Reserve for next CL registration</li>
                  <li>→ <strong className="text-white">Sold:</strong> Listed on oneVone marketplace</li>
                  <li>→ <strong className="text-white">Traded:</strong> Exchanged peer-to-peer</li>
                </ul>
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
                  Marketplace generates 2-3% transaction fees passively.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom: 5 Moats */}
        <div className="w-full mt-2">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <MoatCard 
              num="1" title="Season Narrative" icon={<CalendarDays className="w-4 h-4"/>}
              desc="ACGL runs 2-hour cups. We run 8-week seasons. Promotion/relegation drama drives repeat entry."
            />
            <MoatCard 
              num="2" title="Dual Revenue Model" icon={<Crown className="w-4 h-4"/>}
              desc="ACGL = B2B only. EA = Game sales. We earn from player entry (B2C) AND brand sponsorship (B2B)."
            />
            <MoatCard 
              num="3" title="Card Marketplace" icon={<CreditCard className="w-4 h-4"/>}
              desc="Players accumulate tradeable digital assets. High switching cost vs ACGL's zero switching cost."
            />
            <MoatCard 
              num="4" title="Geo White Space" icon={<Globe2 className="w-4 h-4"/>}
              desc="ACGL owns SA. We plant the flag in Nigeria (220M people, 85% mobile) before they notice."
            />
            <MoatCard 
              num="5" title="Dual-Platform" icon={<Smartphone className="w-4 h-4"/>}
              desc="We build dedicated mobile leagues with the same structure. ACGL is console-dominant."
            />
          </div>
        </div>

        {/* Bottom Callout */}
        <div className="w-full bg-primary py-3 rounded-xl shadow-[0_0_20px_hsl(var(--primary)/0.3)] text-center mt-2">
          <p className="text-sm md:text-base font-black text-[#02040A] uppercase tracking-widest italic">
            ACGL is a tournament operator. We are a league builder. Different products. Different player psychology. Different economics.
          </p>
        </div>

      </div>
    </section>
  );
}

// --- Helper Components ---

function MatrixRow({ feature, onevone, acgl, ea, discord }: { 
  feature: string, 
  onevone: {type: 'check'|'x'|'warning', text: string},
  acgl: {type: 'check'|'x'|'warning', text: string},
  ea: {type: 'check'|'x'|'warning', text: string},
  discord: {type: 'check'|'x'|'warning', text: string}
}) {
  return (
    <div className="grid grid-cols-5 gap-2 p-3 hover:bg-white/5 transition-colors items-center group">
      <div className="col-span-1 text-xs font-bold text-slate-300 uppercase tracking-wider pl-2">
        {feature}
      </div>
      
      {/* oneVone Column */}
      <div className="col-span-1 bg-primary/10 border border-primary/20 rounded-lg p-2 flex flex-col items-center justify-center text-center gap-1 h-full shadow-[0_0_10px_hsl(var(--primary)/0.05)]">
        {onevone.type === 'check' && <CheckCircle2 className="w-4 h-4 text-primary" strokeWidth={3} />}
        <span className="text-[10px] font-bold text-white leading-tight">{onevone.text}</span>
      </div>

      {/* Competitor Columns */}
      <MatrixCell data={acgl} />
      <MatrixCell data={ea} />
      <MatrixCell data={discord} />
    </div>
  );
}

function MatrixCell({ data }: { data: {type: 'check'|'x'|'warning', text: string} }) {
  return (
    <div className="col-span-1 flex flex-col items-center justify-center text-center gap-1 p-2 opacity-80 group-hover:opacity-100 transition-opacity">
      {data.type === 'check' && <CheckCircle2 className="w-4 h-4 text-emerald-500/70" strokeWidth={2.5} />}
      {data.type === 'x' && <X className="w-4 h-4 text-slate-600" strokeWidth={2.5} />}
      {data.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500/70" strokeWidth={2.5} />}
      <span className="text-[10px] font-medium text-slate-400 leading-tight">{data.text}</span>
    </div>
  );
}

function MoatCard({ num, title, icon, desc }: { num: string, title: string, icon: React.ReactNode, desc: string }) {
  return (
    <div className="bg-surface/40 border border-white/10 rounded-xl p-4 flex flex-col gap-2 hover:border-primary/30 transition-colors group">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-5 h-5 rounded bg-primary/20 text-primary flex items-center justify-center font-black text-[10px]">
          {num}
        </div>
        <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-1.5">
          {icon} {title}
        </h4>
      </div>
      <p className="text-[9px] text-slate-400 font-medium leading-snug">
        {desc}
      </p>
    </div>
  );
}
