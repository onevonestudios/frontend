import { Gamepad2, Smartphone, Globe, ChevronDown } from "lucide-react";

export function MarketSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#02040A] snap-start shrink-0 py-12">
      {/* Background Map & Gradients */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none flex items-center justify-center text-white">
        <Globe className="w-[120vw] h-[120vw] md:w-[80vw] md:h-[80vw] text-slate-500 opacity-20" strokeWidth={0.5} />
      </div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.1),transparent_50%)]"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.05),transparent_50%)]"></div>

      <div className="z-10 w-full max-w-7xl px-4 md:px-8 flex flex-col h-full justify-between gap-6">
        
        {/* Header */}
        <div className="text-center space-y-2 mt-2">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-[1.1] max-w-5xl mx-auto">
            A Large, Mobile-First Addressable Market — Concentrated in Underserved Geographies.
          </h2>
          <p className="text-lg md:text-xl font-bold text-slate-300 uppercase tracking-widest">
            We&apos;re Building Where No One Else Is.
          </p>
        </div>

        {/* Top: Split Funnel */}
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center relative mt-4">
          
          {/* Top Funnel Level */}
          <div className="bg-surface/80 backdrop-blur-md border border-white/10 rounded-2xl p-4 w-full max-w-md text-center shadow-xl relative z-20">
            <div className="text-3xl md:text-4xl font-black text-white tracking-tighter">500M+</div>
            <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">Total Competitive Sports Gamers<sup className="text-[10px] ml-1">4</sup></div>
          </div>

          {/* Connecting Lines Down */}
          <div className="flex w-full max-w-md justify-center relative h-8 z-10">
            <div className="w-1/2 border-r border-b border-white/20 rounded-br-xl -mt-4 mb-4 mr-4"></div>
            <div className="w-1/2 border-l border-b border-white/20 rounded-bl-xl -mt-4 mb-4 ml-4"></div>
          </div>

          {/* Split Level */}
          <div className="flex w-full gap-4 md:gap-8 relative z-20">
            
            {/* Console Path */}
            <div className="flex-1 flex flex-col items-center gap-3">
              <div className="w-full bg-slate-900/80 backdrop-blur-md border border-slate-700 rounded-2xl p-5 text-center shadow-lg relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Gamepad2 className="w-24 h-24 text-slate-300" />
                </div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Gamepad2 className="w-5 h-5 text-slate-400" />
                  <h3 className="text-lg font-black text-slate-300 uppercase tracking-wider">Console / PC FC</h3>
                </div>
                <div className="text-4xl font-black text-white tracking-tighter mb-1">~15M</div>
                <p className="text-xs text-slate-400 font-medium leading-tight h-8">Competitive 1v1 players (est.)<sup className="text-[8px] ml-0.5">1</sup></p>
              </div>
              
              <ChevronDown className="w-6 h-6 text-slate-600" />
              
              <div className="w-full bg-slate-800/80 backdrop-blur-md border border-slate-600 rounded-2xl p-4 text-center shadow-[0_0_20px_rgba(255,255,255,0.05)]">
                <div className="text-3xl font-black text-white tracking-tighter mb-1">~3M <span className="text-lg text-slate-400">SAM</span></div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-900/50 py-1 rounded inline-block px-2">(Will pay $10-100)</p>
              </div>
            </div>

            {/* Mobile Path */}
            <div className="flex-1 flex flex-col items-center gap-3">
              <div className="w-full bg-primary/10 backdrop-blur-md border border-primary/30 rounded-2xl p-5 text-center shadow-[0_0_30px_hsl(var(--primary)/0.15)] relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Smartphone className="w-24 h-24 text-primary" />
                </div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Smartphone className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-black text-primary uppercase tracking-wider">FC Mobile</h3>
                </div>
                <div className="text-4xl font-black text-white tracking-tighter mb-1">~50M</div>
                <p className="text-xs text-primary/70 font-medium leading-tight h-8">Monthly active in priority regions (est.)<sup className="text-[8px] ml-0.5">2</sup></p>
              </div>
              
              <ChevronDown className="w-6 h-6 text-primary/50" />
              
              <div className="w-full bg-primary/20 backdrop-blur-md border border-primary/40 rounded-2xl p-4 text-center shadow-[0_0_30px_hsl(var(--primary)/0.2)]">
                <div className="text-3xl font-black text-white tracking-tighter mb-1">~7M <span className="text-lg text-primary/70">SAM</span></div>
                <p className="text-[10px] font-bold text-primary uppercase tracking-widest bg-black/30 py-1 rounded inline-block px-2">(Will pay $5-25)</p>
              </div>
            </div>

          </div>

          {/* Connecting Lines Down to Total */}
          <div className="flex w-full max-w-md justify-center relative h-8 z-10">
            <div className="w-1/2 border-r border-t border-white/20 rounded-tr-xl mt-4 -mb-4 mr-4"></div>
            <div className="w-1/2 border-l border-t border-white/20 rounded-tl-xl mt-4 -mb-4 ml-4"></div>
          </div>

          {/* Bottom Funnel Level: Total TAM */}
          <div className="bg-gradient-to-r from-slate-800 via-primary/30 to-primary/20 backdrop-blur-xl border border-white/20 rounded-2xl p-5 w-full max-w-md text-center shadow-[0_0_40px_hsl(var(--primary)/0.2)] relative z-20 mt-4">
            <div className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-1">~10M</div>
            <div className="text-sm md:text-base font-black text-primary uppercase tracking-widest">Serviceable Addressable Market (SAM)</div>
            <div className="text-[10px] text-slate-300 mt-1 font-medium">(Combined console + mobile, our priority regions)</div>
          </div>

        </div>

        {/* Middle: Geographic Strategy (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 w-full mt-4">
          <RegionColumn 
            phase="PHASE 1" year="Year 1-2" region="AFRICA"
            stats={[
              "1.4B population",
              "~349M gamers",
              "Football-obsessed culture",
              "Mobile-first economy"
            ]}
            mobilePct={90} consolePct={10}
          />
          <RegionColumn 
            phase="PHASE 2" year="Year 2-3" region="SOUTHEAST ASIA"
            stats={[
              "~680M population",
              "High engagement",
              "Mobile-dominant",
              "Strong FC Mobile penetration"
            ]}
            mobilePct={85} consolePct={15}
          />
          <RegionColumn 
            phase="PHASE 3" year="Year 3-4" region="LATAM"
            stats={[
              "~650M population",
              "Football-native culture",
              "Growing mobile adoption",
              "Improving payments rails"
            ]}
            mobilePct={75} consolePct={25}
          />
        </div>

        {/* Bottom: Key Insight */}
        <div className="w-full bg-primary/10 border-l-4 border-primary p-5 md:p-6 rounded-r-2xl backdrop-blur-md shadow-2xl mt-2">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="space-y-1">
              <h4 className="text-lg md:text-xl font-black text-white uppercase tracking-wide">
                Our priority markets are <span className="text-primary">75-90% mobile-first.</span>
              </h4>
              <p className="text-sm md:text-base font-medium text-slate-300">
                A console-only product would miss 75-90% of the addressable population in those geographies.
              </p>
            </div>
            <div className="bg-primary text-[#02040A] px-4 py-2 rounded-lg font-black uppercase tracking-widest text-sm text-center shrink-0">
              Two-tier strategy<br/>designed for this reality
            </div>
          </div>
        </div>

        {/* Sources Strip */}
        <div className="w-full text-center border-t border-white/10 pt-4 mt-2">
          <p className="text-[9px] text-slate-500 font-medium leading-relaxed">
            <span className="text-slate-400 font-bold">Sources:</span> 
            <sup className="ml-1">1</sup>EA Q2 FY24 earnings (Nov 2023); 
            <sup className="ml-1">2</sup>EA SPORTS FC Mobile press release (Sept 2023); 
            <sup className="ml-1">3</sup>Carry1st × Newzoo Africa Games Report (2024); 
            <sup className="ml-1">4</sup>Newzoo Global Games Market 2024. 
            <br/>
            <span className="italic">Note: Top-of-funnel and SAM are different concepts. Serviceable subsets are bottom-up estimates from EA disclosures + regional gamer-population data.</span>
          </p>
        </div>

      </div>
    </section>
  );
}

// --- Helper Components ---

function RegionColumn({ 
  phase, year, region, stats, mobilePct, consolePct 
}: { 
  phase: string; year: string; region: string; stats: string[]; mobilePct: number; consolePct: number;
}) {
  return (
    <div className="bg-surface/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col h-full hover:border-primary/30 transition-colors group">
      
      {/* Header */}
      <div className="border-b border-white/10 pb-3 mb-4">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest">{phase}</span>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{year}</span>
        </div>
        <h3 className="text-xl font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
          {region}
        </h3>
      </div>

      {/* Stats List */}
      <ul className="space-y-2 mb-6 flex-1">
        {stats.map((stat, i) => (
          <li key={i} className="text-sm text-slate-300 font-medium flex items-start gap-2">
            <div className="w-1 h-1 rounded-full bg-primary/50 mt-2 shrink-0"></div>
            {stat}
          </li>
        ))}
      </ul>

      {/* Device Split Chart */}
      <div className="bg-black/40 rounded-xl p-3 border border-white/5">
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 text-center">Device Split</div>
        
        {/* Mobile Bar */}
        <div className="flex items-center gap-2 mb-2">
          <Smartphone className="w-3 h-3 text-primary shrink-0" />
          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${mobilePct}%` }}></div>
          </div>
          <span className="text-xs font-black text-white w-8 text-right">{mobilePct}%</span>
        </div>
        
        {/* Console Bar */}
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-3 h-3 text-slate-500 shrink-0" />
          <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-slate-500 rounded-full" style={{ width: `${consolePct}%` }}></div>
          </div>
          <span className="text-xs font-black text-slate-400 w-8 text-right">{consolePct}%</span>
        </div>
      </div>

    </div>
  );
}
