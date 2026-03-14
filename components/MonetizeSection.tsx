import { Percent, Video, CheckCircle } from "lucide-react";

const MonetizeSection = () => {
  return (
    <section className="py-20 md:py-32 bg-surface border-y border-slate-100 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10">
        {/* Left Content */}
        <div>
          <div className="inline-block bg-accent-purple/10 text-accent-purple border border-accent-purple/20 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6 font-heading">
            For Serious Gamers
          </div>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-8 uppercase leading-none font-heading">
            Monetize Your <br />
            <span className="text-gradient-skills">God-Tier Skills</span>
          </h2>
          <p className="text-xl text-muted-foreground font-display mb-10">
            Stop playing for free. oneVone Play offers the industry's most competitive revenue model designed to turn your hobby into a profession.
          </p>

          <ul className="flex flex-col gap-8">
            <li className="flex items-start gap-5">
              <div className="bg-primary/10 p-3 rounded-xl text-primary">
                <Percent className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-2xl font-bold mb-1 font-heading">Top 8 Payout Model</h4>
                <p className="text-base text-muted-foreground font-display">
                  The prize pool is split among the top 8 players in each league with varying percentages. Climb the leaderboard to maximize your earnings.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-5">
              <div className="bg-accent-purple/10 p-3 rounded-xl text-accent-purple">
                <Video className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-2xl font-bold mb-1 font-heading">Stream & Earn Revenue</h4>
                <p className="text-base text-muted-foreground font-display">
                  Turn your matches into a consistent income stream. Use these to grow your social presence and monetize your gameplay across Twitch, Reels, and YouTube..
                </p>
              </div>
            </li>
            <li className="flex items-start gap-5">
              <div className="bg-accent-coral/10 p-3 rounded-xl text-accent-coral">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-2xl font-bold mb-1 font-heading">Instant Withdrawals</h4>
                <p className="text-base text-muted-foreground font-display">
                  No waiting periods. Once your league standings are verified, withdraw your earnings instantly via PayPal or Crypto.
                </p>
              </div>
            </li>
          </ul>

          {/* <div className="mt-12">
            <button className="bg-foreground text-white px-10 py-5 rounded-xl font-bold font-heading text-xl uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg">
              Calculate Earnings
            </button>
          </div> */}
        </div>

        {/* Right Content - Dashboard Preview */}
        <div className="relative">
          <div className="rounded-3xl overflow-hidden border border-slate-100 shadow-2xl bg-white relative p-4">
            <img
              alt="Streamer Dashboard with Earnings"
              className="w-full rounded-2xl"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBqCBxjiJEzSzZVwGp160aBRRjm1Im_i7DL6DoALtBBqftjIAIdvA_3BVzJKuumL0ROPReVELYtkPhlTQ7nA0M76wuJqIrn5C0kLCFZ5CKHQ1sEcRNqkoo3qvyZtv3uDfr1Re7B_W3aV1tOwA6TIMtCl8SkTKqSLdk1eTDl3NQrh6K8dYk1Kj4QR-rtEPrAdIHuIG2GyxXLTaYi3GF9YQMFkmukOVrgwJqXeMWUfNf6gMf4QEtJVrZsv8ZwHyxfwinQqaJjTiRou5w"
            />
            <div className="absolute bottom-4 left-4 right-4 md:bottom-10 md:left-10 md:right-10 bg-white/95 backdrop-blur-md border border-slate-100 p-6 md:p-8 rounded-2xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
              <div>
                <p className="text-muted-foreground text-xs uppercase tracking-widest font-heading mb-1">Match Earnings</p>
                <p className="text-4xl sm:text-5xl font-bold text-primary font-heading">$1,250.00</p>
              </div>
              <div className="hidden sm:block h-14 w-px bg-slate-100" />
              <div className="text-left sm:text-right">
                <p className="text-muted-foreground text-xs uppercase tracking-widest font-heading mb-1">Status</p>
                <p className="text-emerald-500 font-bold flex items-center sm:justify-end gap-1 font-heading text-xl">
                  <CheckCircle className="w-5 h-5" /> Paid
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MonetizeSection;
