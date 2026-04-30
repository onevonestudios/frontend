import { 
  CheckCircle2, 
  X, 
  AlertTriangle, 
  Trophy,
  Crown,
  CreditCard,
  Info
} from "lucide-react";

export function CompetitionSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.05),transparent_60%)]"></div>

      <div className="z-10 w-full max-w-7xl px-8 flex flex-col h-full justify-center gap-8">
        
        {/* Header */}
        <div className="text-center space-y-3 mt-4">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tight leading-[1.1]">
            Brackets Are Events. We Run the Season.
          </h2>
          <p className="text-lg md:text-xl font-medium text-slate-300 max-w-5xl mx-auto leading-relaxed">
            We are the first FC-native platform combining a recurring seasonal pyramid, sponsored Champions League, and tradeable progression assets in a single product. Existing alternatives address subsets of this stack.
          </p>
        </div>

        {/* Main Content: Split Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-stretch w-full flex-1 mt-4">
          
          {/* LEFT: Competitive Matrix (Takes up more space) */}
          <div className="flex-[3] flex flex-col relative">
            <div className="w-full bg-surface/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-full">
              
              {/* Table Header */}
              <div className="grid grid-cols-5 gap-2 p-4 bg-white/5 border-b border-white/10 items-end">
                <div className="col-span-1 text-xs font-bold text-slate-500 uppercase tracking-widest pl-4 pb-2">Feature</div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1">
                  <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center shadow-[0_0_15px_hsl(var(--primary)/0.5)] mb-1">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-sm font-black text-white uppercase tracking-wider leading-none">oneVone</span>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest leading-none mt-1">(Console+Mobile)</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1 opacity-80">
                  <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center mb-1">
                    <span className="text-xs font-black text-slate-300">ACGL</span>
                  </div>
                  <span className="text-sm font-black text-slate-300 uppercase tracking-wider leading-none">ACGL</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">(African CGL)</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1 opacity-80">
                  <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center mb-1">
                    <span className="text-xs font-black text-slate-400">EA</span>
                  </div>
                  <span className="text-sm font-black text-slate-300 uppercase tracking-wider leading-none">EA Ranked</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">Mode</span>
                </div>
                <div className="col-span-1 flex flex-col items-center text-center gap-1 opacity-80">
                  <div className="w-10 h-10 rounded-lg bg-[#5865F2]/20 flex items-center justify-center mb-1">
                    <span className="text-xs font-black text-[#5865F2]">DC</span>
                  </div>
                  <span className="text-sm font-black text-slate-300 uppercase tracking-wider leading-none">Discord</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">Leagues</span>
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
            <div className="text-xs text-slate-500 mt-3 pl-4">
              Source: ACGL public site (acgl.gg), Esports Central (2021–2024). All competitor claims are framed against currently observable behavior.
            </div>
          </div>

          {/* RIGHT: Callouts */}
          <div className="flex-[1.5] flex flex-col gap-6">
            {/* Champions League Callout */}
            <div className="bg-gradient-to-b from-amber-500/10 to-primary/10 border border-amber-500/30 rounded-3xl p-8 flex flex-col relative overflow-hidden shadow-[0_0_30px_rgba(251,191,36,0.1)] flex-1">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/20 blur-3xl rounded-full"></div>
              
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 border border-amber-500/30">
                  <Crown className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-widest leading-tight">The oneVone</h3>
                  <h3 className="text-2xl font-black text-white uppercase tracking-wider leading-tight">Champions League</h3>
                </div>
              </div>

              <div className="text-xs font-bold bg-amber-500 text-black px-3 py-1 rounded w-fit uppercase tracking-widest mb-6 relative z-10">
                The B2B Layer
              </div>

              <div className="space-y-4 text-sm text-slate-300 font-medium relative z-10">
                <p className="leading-relaxed">
                  Every season, the top 4 players in each Elite tier division automatically qualify. 
                  <strong className="text-white"> 16 Elite players per ecosystem. No buy-in.</strong>
                </p>
                <p className="leading-relaxed">
                  Funding model: oneVone solicits a single title sponsor (or sector-specific sponsors) per season (telco, energy drink, sportswear). 
                  <strong className="text-amber-400"> Prize pool comes from sponsor commitment; players do not pay.</strong>
                </p>
                <div className="bg-black/30 p-4 rounded-xl border border-white/5 mt-4">
                  <p className="text-white font-bold text-xs uppercase tracking-wider mb-2">Dual Revenue Model</p>
                  <p className="text-xs leading-relaxed">This is the B2B revenue layer. Leagues are B2C. Two distinct revenue surfaces, one platform.</p>
                </div>
                <div className="flex items-start gap-2 mt-4 opacity-70">
                  <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-400 italic leading-relaxed">Disclosure: No sponsorship contracts are signed today. Sponsorship is part of the Year 2+ commercial plan.</p>
                </div>
              </div>
            </div>

            {/* Promotional Cards Callout */}
            <div className="bg-surface/40 border border-white/10 rounded-3xl p-8 relative overflow-hidden flex-1">
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black text-white uppercase tracking-wider leading-tight">Promotional Cards</h3>
              </div>
              
              <div className="space-y-4 text-sm text-slate-300 font-medium relative z-10">
                <p className="leading-relaxed">
                  Each top-3 finisher in eligible leagues earns one tradeable card scoped to (skill tier, division).
                </p>
                <ul className="space-y-2 ml-2">
                  <li><strong className="text-white">→ USED:</strong> burned to access next season&apos;s higher path</li>
                  <li><strong className="text-white">→ SOLD:</strong> listed on the oneVone marketplace</li>
                  <li><strong className="text-white">→ TRADED:</strong> exchanged peer-to-peer</li>
                </ul>
                <div className="bg-primary/10 p-4 rounded-xl border border-primary/20 mt-6">
                  <p className="text-primary font-bold text-xs uppercase tracking-wider mb-1">Marketplace platform fee: 12% per sale</p>
                  <p className="text-xs text-slate-300">Recurring transaction revenue independent of league entries.</p>
                </div>
              </div>
            </div>
          </div>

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
      <div className="col-span-1 text-xs font-bold text-slate-300 uppercase tracking-wider pl-4 leading-tight">
        {feature}
      </div>
      
      {/* oneVone Column */}
      <div className="col-span-1 bg-primary/10 border border-primary/20 rounded-xl p-2 flex flex-col items-center justify-center text-center gap-1.5 h-full shadow-[0_0_15px_hsl(var(--primary)/0.05)]">
        {onevone.type === 'check' && <CheckCircle2 className="w-5 h-5 text-primary" strokeWidth={3} />}
        <span className="text-xs font-bold text-white leading-tight">{onevone.text}</span>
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
    <div className="col-span-1 flex flex-col items-center justify-center text-center gap-1.5 p-2 opacity-80 group-hover:opacity-100 transition-opacity">
      {data.type === 'check' && <CheckCircle2 className="w-5 h-5 text-emerald-500/70" strokeWidth={2.5} />}
      {data.type === 'x' && <X className="w-5 h-5 text-slate-600" strokeWidth={2.5} />}
      {data.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-500/70" strokeWidth={2.5} />}
      <span className="text-xs font-medium text-slate-400 leading-tight">{data.text}</span>
    </div>
  );
}
