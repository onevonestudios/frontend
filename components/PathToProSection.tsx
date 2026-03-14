import { Trophy, Cast, Coins } from "lucide-react";

const PathToProSection = () => {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20 md:py-32 relative">
      <div className="text-center mb-16 md:mb-24 relative z-10">
        <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 font-heading">YOUR PATH TO PRO</h2>
        <p className="text-muted-foreground font-medium font-display text-lg">
          Three steps to monetize your skills and climb the ranks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 relative z-10">
        {/* Step 1 */}
        <div className="relative bg-white p-6 md:p-10 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group hover:-translate-y-2">
          <div className="absolute -top-4 -right-2 bg-accent-coral text-white text-xs font-black px-4 py-1.5 rounded-lg shadow-lg transform rotate-3 z-20 font-heading tracking-wider uppercase">
            Start Free: League
          </div>
          <div className="h-20 w-20 flex items-center justify-center mb-10 bg-primary/10 rounded-2xl">
            <Trophy className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-4 font-heading">1. Join a League</h3>
          <p className="text-muted-foreground font-display leading-relaxed">
            Enter the ecosystem. Start in our <span className="text-primary font-bold">Free Leagues</span> to test your skills, or buy-in directly to Pro Tiers for higher stakes.
          </p>
        </div>

        {/* Step 2 */}
        <div className="relative bg-white p-6 md:p-10 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-accent-purple/5 transition-all duration-300 group hover:-translate-y-2">
          <div className="h-20 w-20 flex items-center justify-center mb-10 bg-accent-purple/10 rounded-2xl">
            <Cast className="w-10 h-10 text-accent-purple" />
          </div>
          <h3 className="text-xl font-bold mb-4 font-heading">2. Stream & Verify</h3>
          <p className="text-muted-foreground font-display leading-relaxed">
            Connect Twitch or YouTube. Our automated overlay system verifies scores in real-time. <span className="text-accent-purple font-bold">No disputes, just gameplay.</span>
          </p>
        </div>

        {/* Step 3 */}
        <div className="relative bg-white p-6 md:p-10 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-accent-coral/5 transition-all duration-300 group hover:-translate-y-2">
          <div className="h-20 w-20 flex items-center justify-center mb-10 bg-accent-coral/10 rounded-2xl">
            <Coins className="w-10 h-10 text-accent-coral" />
          </div>
          <h3 className="text-xl font-bold mb-4 font-heading">3. Rank & Earn Rewards</h3>
          <p className="text-muted-foreground font-display leading-relaxed">
            Finish in the top 8 of your league to <span className="text-accent-coral font-bold"> claim your share of the prize pool.</span> Rewards are distributed based on your final standing.
          </p>
        </div>
      </div>
    </section>
  );
};

export default PathToProSection;
