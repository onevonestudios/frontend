import { 
  CheckCircle2, 
  X, 
  AlertTriangle, 
  Trophy,
  Crown,
  CreditCard,
  Globe2,
  CalendarDays,
  Smartphone,
  Info
} from "lucide-react";

export function CompetitionSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-6">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.05),transparent_60%)]"></div>

      <div className="z-10 w-full max-w-7xl px-6 md:px-8 flex flex-col h-full justify-between gap-4">
        
        {/* Header */}
        <div className="text-center space-y-1 mt-2">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Brackets Are Events. We Run the Season.
          </h2>
          <p className="text-xs md:text-sm font-medium text-slate-300 max-w-4xl mx-auto leading-relaxed">
            We are the first FC-native platform combining a recurring seasonal pyramid, sponsored Champions League, and tradeable progression assets in a single product. Existing alternatives address subsets of this stack.
          </p>
        </div>

        {/* Main Content: Split Layout */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch w-full flex-1 mt-2">
          
          {/* LEFT: Competitive Matrix (Takes up more space) */}
          <div className="flex-[3] flex flex-col relative">
            <div className="w-full bg-surface/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full">
              
              {/* Table Header */}
              <div className="grid grid-cols-5 gap-1 p-2 bg-white/5 border-b border-white/10 items-end">
                <div className="col-span-1 text-[9px] font-bold text-slate-500 uppercase tracking-widest pl-2 pb-1">Feature</div>
                <div className="col-span-1 flex flex-col items-center text-center gap-0.5">
                  <div className="w-6 h-6 rounded bg-primary flex items-center justify-center shadow-[0_0_10px_hsl(var(--primary)/0.5)] mb-0.5">
                    <Trophy className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-[10px] font-black text-white uppercase tracking-wider leading-none">oneVone</span>
                  <span className="text-[7px] font-bold text-primary uppercase tracking-widest leading-none">(Console+Mobile)</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-0.5 opacity-80">
                  <div className="w-6 h-6 rounded bg-slate-700 flex items-center justify-center mb-0.5">
                    <span className="text-[9px] font-black text-slate-300">ACGL</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider leading-none">ACGL</span>
                  <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest leading-none">(African CGL)</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-0.5 opacity-80">
                  <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center mb-0.5">
                    <span className="text-[9px] font-black text-slate-400">EA</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider leading-none">EA Ranked</span>
                  <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest leading-none">Mode</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-0.5 opacity-80">
                  <div className="w-6 h-6 rounded bg-[#5865F2]/20 flex items-center justify-center mb-0.5">
                    <span className="text-[9px] font-black text-[#5865F2]">DC</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-wider leading-none">Discord</span>
                  <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest leading-none">Leagues</span>
                </div>
              </div>

              {/* Table Body */}
              <div className="flex flex-col divide-y divide-white/5 flex-1 overflow-y-auto">
                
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
                  onevone={{ type: 'check', text: "Top 3 earn tradeable digital assets" }}
                  acgl={{ type: 'x', text: "None" }}
                  ea={{ type: 'x', text: "None" }}
                  discord={{ type: 'x', text: "None" }}
                />
                
                <MatrixRow 
                  feature="Mobile Leagues"
                  onevone={{ type: 'check', text: "Dedicated mobile ecosystem" }}
                  acgl={{ type: 'warning', text: "Weekly cups (small entries, ZAR prizes)" }}
                  ea={{ type: 'x', text: "None" }}
                  discord={{ type: 'x', text: "Console-only in practice" }}
                />
                
                <MatrixRow 
                  feature="Cash Prizes"
                  onevone={{ type: 'check', text: "Real cash (entry-fee and sponsor funded)" }}
                  acgl={{ type: 'warning', text: "ZAR1k–5k cash + virtual Embers" }}
                  ea={{ type: 'x', text: "In-game" }}
                  discord={{ type: 'warning', text: "Sometimes (operator-dependent)" }}
                />
                
                <MatrixRow 
                  feature="Trust/Verification"
                  onevone={{ type: 'check', text: "Stream-bound match code + embed proof" }}
                  acgl={{ type: 'x', text: "Screenshot + manual admin review" }}
                  ea={{ type: 'check', text: "Official matchmaking" }}
                  discord={{ type: 'x', text: "Disputes common" }}
                />
                
                <MatrixRow 
                  feature="Brand Revenue"
                  onevone={{ type: 'check', text: "B2B Champions League + B2C leagues" }}
                  acgl={{ type: 'check', text: "B2B sponsor only (no B2C entry layer)" }}
                  ea={{ type: 'x', text: "None" }}
                  discord={{ type: 'x', text: "None" }}
                />
                
                <MatrixRow 
                  feature="Geographic Focus"
                  onevone={{ type: 'check', text: "Africa → SEA → LATAM" }}
                  acgl={{ type: 'x', text: "South Africa only" }}
                  ea={{ type: 'x', text: "Global, no Africa focus" }}
                  discord={{ type: 'x', text: "Console-dominant" }}
                />
                
                <MatrixRow 
                  feature="Player Lock-in"
                  onevone={{ type: 'check', text: "High (cards + tables + marketplace)" }}
                  acgl={{ type: 'x', text: "Low (fresh cup each week)" }}
                  ea={{ type: 'x', text: "Low" }}
                  discord={{ type: 'x', text: "Low" }}
                />

              </div>
            </div>
            {/* Source Strip */}
            <div className="text-[8px] text-slate-500 mt-1 pl-2">
              Source: ACGL public site (acgl.gg), Esports Central (2021–2024). All competitor claims are framed against currently observable behavior.
            </div>
          </div>

          {/* RIGHT: Callouts */}
          <div className="flex-[1.5] flex flex-col gap-3">
            {/* Champions League Callout */}
            <div className="bg-gradient-to-b from-amber-500/10 to-primary/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col relative overflow-hidden shadow-[0_0_20px_rgba(251,191,36,0.1)] flex-1">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/20 blur-3xl rounded-full"></div>
              
              <div className="flex items-center gap-2 mb-2 relative z-10">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 border border-amber-500/30">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-amber-400 uppercase tracking-widest leading-tight">The oneVone</h3>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider leading-tight">Champions League</h3>
                </div>
              </div>

              <div className="text-[8px] font-bold bg-amber-500 text-black px-1.5 py-0.5 rounded w-fit uppercase tracking-widest mb-2 relative z-10">
                The B2B Layer
              </div>

              <div className="space-y-2 text-[10px] text-slate-300 font-medium relative z-10">
                <p>
                  Every season, the top 4 players in each Elite tier division automatically qualify. 
                  <strong className="text-white"> 16 Elite players per ecosystem. No buy-in.</strong>
                </p>
                <p>
                  Funding model: oneVone solicits a single title sponsor (or sector-specific sponsors) per season (telco, energy drink, sportswear). 
                  <strong className="text-amber-400"> Prize pool comes from sponsor commitment; players do not pay.</strong>
                </p>
                <div className="bg-black/30 p-2 rounded-lg border border-white/5">
                  <p className="text-white font-bold text-[9px] uppercase tracking-wider mb-0.5">Dual Revenue Model</p>
                  <p className="text-[9px]">This is the B2B revenue layer. Leagues are B2C. Two distinct revenue surfaces, one platform.</p>
                </div>
                <div className="flex items-start gap-1 mt-1 opacity-70">
                  <Info className="w-3 h-3 text-slate-400 shrink-0" />
                  <p className="text-[8px] text-slate-400 italic">Disclosure: No sponsorship contracts are signed today. Sponsorship is part of the Year 2+ commercial plan.</p>
                </div>
              </div>
            </div>

            {/* Promotional Cards Callout */}
            <div className="bg-surface/40 border border-white/10 rounded-2xl p-4 relative overflow-hidden flex-1">
              <div className="flex items-center gap-2 mb-2 relative z-10">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider leading-tight">Promotional Cards</h3>
              </div>
              
              <div className="space-y-2 text-[10px] text-slate-300 font-medium relative z-10">
                <p>
                  Each top-3 finisher in eligible leagues earns one tradeable card scoped to (skill tier, division).
                </p>
                <ul className="space-y-1 ml-1">
                  <li><strong className="text-white">→ USED:</strong> burned to access next season&apos;s higher path</li>
                  <li><strong className="text-white">→ SOLD:</strong> listed on the oneVone marketplace</li>
                  <li><strong className="text-white">→ TRADED:</strong> exchanged peer-to-peer</li>
                </ul>
                <div className="bg-primary/10 p-2 rounded-lg border border-primary/20 mt-2">
                  <p className="text-primary font-bold text-[9px] uppercase tracking-wider">Marketplace platform fee: 12% per sale</p>
                  <p className="text-[8px] text-slate-300">Recurring transaction revenue independent of league entries.</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom: 5 Moats */}
        <div className="w-full mt-1">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <MoatCard 
              num="1" title="Season Narrative" icon={<CalendarDays className="w-3 h-3"/>}
              desc="Cups end in 2 hours. Seasons compound across 8 weeks. Promotion/relegation drama drives returning emotional drivers."
            />
            <MoatCard 
              num="2" title="Dual Revenue" icon={<Crown className="w-3 h-3"/>}
              desc="Competitors are B2B-only or B2C-only. We earn from both surfaces against the same audience."
            />
            <MoatCard 
              num="3" title="Card Marketplace" icon={<CreditCard className="w-3 h-3"/>}
              desc="Tradeable performance assets accumulate. Switching platforms means losing portfolio value."
            />
            <MoatCard 
              num="4" title="Geo White Space" icon={<Globe2 className="w-3 h-3"/>}
              desc="Africa's largest FC markets (Nigeria) are not served by organized seasonal leagues today."
            />
            <MoatCard 
              num="5" title="Dual-Platform" icon={<Smartphone className="w-3 h-3"/>}
              desc="Competitors are console-dominant. We build dedicated mobile leagues with the same structure."
            />
          </div>
        </div>

        {/* Bottom Callout */}
        <div className="w-full bg-primary py-2 rounded-xl shadow-[0_0_15px_hsl(var(--primary)/0.3)] text-center mt-1">
          <p className="text-xs md:text-sm font-black text-[#02040A] uppercase tracking-widest italic">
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
    <div className="grid grid-cols-5 gap-1 p-1.5 hover:bg-white/5 transition-colors items-center group">
      <div className="col-span-1 text-[9px] font-bold text-slate-300 uppercase tracking-wider pl-2 leading-tight">
        {feature}
      </div>
      
      {/* oneVone Column */}
      <div className="col-span-1 bg-primary/10 border border-primary/20 rounded p-1 flex flex-col items-center justify-center text-center gap-0.5 h-full shadow-[0_0_10px_hsl(var(--primary)/0.05)]">
        {onevone.type === 'check' && <CheckCircle2 className="w-3 h-3 text-primary" strokeWidth={3} />}
        <span className="text-[8px] font-bold text-white leading-tight">{onevone.text}</span>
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
    <div className="col-span-1 flex flex-col items-center justify-center text-center gap-0.5 p-1 opacity-80 group-hover:opacity-100 transition-opacity">
      {data.type === 'check' && <CheckCircle2 className="w-3 h-3 text-emerald-500/70" strokeWidth={2.5} />}
      {data.type === 'x' && <X className="w-3 h-3 text-slate-600" strokeWidth={2.5} />}
      {data.type === 'warning' && <AlertTriangle className="w-3 h-3 text-amber-500/70" strokeWidth={2.5} />}
      <span className="text-[8px] font-medium text-slate-400 leading-tight">{data.text}</span>
    </div>
  );
}

function MoatCard({ num, title, icon, desc }: { num: string, title: string, icon: React.ReactNode, desc: string }) {
  return (
    <div className="bg-surface/40 border border-white/10 rounded-lg p-2.5 flex flex-col gap-1 hover:border-primary/30 transition-colors group">
      <div className="flex items-center gap-1.5 mb-0.5">
        <div className="w-4 h-4 rounded bg-primary/20 text-primary flex items-center justify-center font-black text-[9px]">
          {num}
        </div>
        <h4 className="text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-1">
          {icon} {title}
        </h4>
      </div>
      <p className="text-[8px] text-slate-400 font-medium leading-snug">
        {desc}
      </p>
    </div>
  );
}
