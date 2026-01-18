import Link from "next/link";
import { Play, Trophy, Users, Grid3X3, GitBranch, Star, ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";

const ChampionsLeague = () => {
    const players = [
        { name: "StrikerPro_99", league: "Diamond Elite League", leagueColor: "text-primary", winRate: "92%", record: "45 - 3", bgGradient: "from-violet-100 to-white" },
        { name: "IronWall_FC", league: "Master League", leagueColor: "text-violet-600", winRate: "88%", record: "42 - 6", bgGradient: "from-orange-50 to-white" },
        { name: "GhostDribbler", league: "Platinum Elite", leagueColor: "text-primary", winRate: "85%", record: "40 - 8", bgGradient: "from-blue-50 to-white" },
        { name: "TheMaestro", league: "Champion II", leagueColor: "text-violet-600", winRate: "90%", record: "44 - 4", bgGradient: "from-rose-50 to-white" },
    ];

    const schedule = [
        { icon: Users, date: "OCT 12 - 14:00 GMT", title: "Group Stages", desc: "4 Groups, Double Elimination", active: true },
        { icon: Grid3X3, date: "OCT 13 - 10:00 GMT", title: "Quarter-Finals", desc: "Top 8 Single Match", active: false },
        { icon: GitBranch, date: "OCT 13 - 16:00 GMT", title: "Semi-Finals", desc: "Best of 3 Format", active: false },
        { icon: Trophy, date: "OCT 14 - 20:00 GMT", title: "Grand Final", desc: "The Ultimate Showdown", active: true, highlight: true },
    ];

    return (
        <div className="min-h-screen bg-background">
            {/* Top Navigation */}
            <Navbar />

            <main className="max-w-[1200px] mx-auto px-4 lg:px-10">
                {/* Hero Section */}
                <section className="py-12 lg:py-20">
                    <div className="flex flex-col lg:flex-row gap-12 items-center">
                        <div className="w-full lg:w-1/2 flex flex-col gap-8">
                            <div className="flex items-center gap-3">
                                <span className="px-3 py-1 bg-violet-100 text-violet-700 text-xs font-bold uppercase tracking-wider rounded-full border border-violet-300">
                                    Sponsor-Backed
                                </span>
                                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider rounded-full border border-emerald-300">
                                    Free Entry
                                </span>
                                {/* <div className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
                                    <Star className="w-4 h-4 text-red-600" />
                                    Red Bull Gaming
                                </div> */}
                            </div>
                            <div className="flex flex-col gap-4">
                                <h1 className="text-5xl lg:text-7xl font-bold leading-tight tracking-tight font-heading uppercase">
                                    CHAMPIONS <br />
                                    <span className="text-primary italic">LEAGUE</span>
                                </h1>
                                <p className="text-lg text-muted-foreground max-w-lg font-display">
                                    The pinnacle of oneVone Play. The top 4 players from each of our top 4 leagues qualify for this prestigious, sponsor-backed showdown. Zero buy-in, ultimate glory.
                                </p>
                            </div>

                            {/* Stats / Prize Pool Display */}
                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-[200px] p-6 rounded-2xl bg-card border border-border shadow-sm">
                                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Prize Pool</p>
                                    <p className="text-4xl font-black bg-gradient-to-r from-primary via-yellow-200 to-primary bg-[length:200%_auto] text-transparent bg-clip-text animate-pulse">$5,000</p>
                                </div>
                                <div className="flex-1 min-w-[200px] p-6 rounded-2xl bg-card border border-border shadow-sm">
                                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Qualification</p>
                                    <p className="text-2xl font-black">Top 4 of Top 4 Leagues</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-4">
                                <a href="#live" className="flex items-center gap-2 min-w-[160px] justify-center rounded-xl h-14 px-8 bg-primary text-primary-foreground text-lg font-bold shadow-xl hover:opacity-90 transition-all">
                                    <Play className="w-5 h-5" />
                                    Watch Live
                                </a>
                                <Link href="/tournament-bracket" className="flex items-center gap-2 min-w-[160px] justify-center rounded-xl h-14 px-8 bg-muted text-foreground text-lg font-bold hover:bg-muted/80 transition-all">
                                    View Bracket
                                </Link>
                            </div>
                        </div>

                        <div className="w-full lg:w-1/2 relative">
                            <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 border-8 border-white bg-gradient-to-br from-primary/20 to-violet-200">
                                <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url("https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&auto=format&fit=crop&q=60")` }}></div>
                            </div>
                            {/* Floating Badge */}
                            <div className="absolute -bottom-6 -left-6 glass p-6 rounded-2xl shadow-xl flex items-center gap-4 animate-bounce bg-white/60 backdrop-blur-md border border-primary/10">
                                <div className="bg-primary/20 p-2 rounded-lg">
                                    <Trophy className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-muted-foreground uppercase">Season Peak</p>
                                    <p className="text-lg font-black">Global Top 0.1%</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Tournament Schedule */}
                <section className="py-16" id="schedule">
                    <div className="flex items-center justify-between mb-10 px-4">
                        <h2 className="text-3xl font-bold tracking-tight font-heading uppercase">Tournament Schedule</h2>
                        <div className="text-primary font-bold text-sm bg-primary/10 px-4 py-2 rounded-full font-heading">LIVE UPDATES</div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 px-4">
                        {schedule.map((item, index) => (
                            <div
                                key={index}
                                className={`relative flex flex-col gap-4 p-6 rounded-2xl bg-card shadow-sm ${item.active ? 'border-l-4 border-l-primary' : 'border-l-4 border-l-muted'
                                    } ${item.highlight ? 'bg-primary/5' : ''}`}
                            >
                                <item.icon className={`w-6 h-6 ${item.active ? 'text-primary' : 'text-muted-foreground'}`} />
                                <div>
                                    <p className={`text-sm font-bold font-heading ${item.highlight ? 'text-primary' : 'text-muted-foreground'}`}>{item.date}</p>
                                    <p className="text-xl font-bold font-heading uppercase">{item.title}</p>
                                    <p className="text-sm text-muted-foreground mt-2 font-display">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Top 16 Players Section */}
                <section className="py-16" id="players">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold mb-4 uppercase tracking-tighter font-heading">Meet the Top 16</h2>
                        <p className="text-muted-foreground font-display">The top 4 players from our top 4 leagues, battling for the Champions Trophy.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {players.map((player, index) => (
                            <div key={index} className="glass bg-white/60 backdrop-blur-md border border-primary/10 rounded-2xl overflow-hidden group hover:-translate-y-2 transition-transform duration-300">
                                <div className={`h-48 bg-gradient-to-br ${player.bgGradient} relative overflow-hidden`}>
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full border-4 border-white shadow-lg bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                                        <Users className="w-16 h-16 text-gray-400" />
                                    </div>
                                </div>
                                <div className="p-6 text-center">
                                    <p className={`text-xs font-black ${player.leagueColor} uppercase mb-1`}>{player.league}</p>
                                    <h3 className="text-xl font-bold mb-4">{player.name}</h3>
                                    <div className="grid grid-cols-2 gap-2 border-t border-border pt-4">
                                        <div>
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Win Rate</p>
                                            <p className="font-bold">{player.winRate}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Season Record</p>
                                            <p className="font-bold">{player.record}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-12 flex justify-center">
                        <button className="px-8 py-3 bg-card border border-border rounded-xl font-bold hover:bg-muted transition-all flex items-center gap-2">
                            See All 16 Players <ChevronDown className="w-4 h-4" />
                        </button>
                    </div>
                </section>

                {/* Live Stream Section */}
                <section className="py-16 scroll-mt-24" id="live">
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center gap-4">
                            <span className="flex size-3 rounded-full bg-red-600 animate-pulse"></span>
                            <h2 className="text-3xl font-bold font-heading uppercase">Live Broadcast</h2>
                        </div>
                        <div className="aspect-video w-full rounded-3xl bg-black overflow-hidden shadow-2xl relative border-8 border-white">
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900/40 backdrop-blur-sm group cursor-pointer">
                                <div className="size-20 rounded-full bg-primary/90 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                                    <Play className="w-10 h-10 text-primary-foreground" />
                                </div>
                                <p className="mt-6 text-white font-bold text-xl">Tournament Stream is Offline</p>
                                <p className="text-white/60">Broadcast starts Oct 12, 14:00 GMT</p>
                            </div>
                            <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url("https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=60")` }}></div>
                        </div>
                    </div>
                </section>

                {/* Sponsors Bar */}
                <section className="py-12 border-t border-border mt-10">
                    <p className="text-center text-xs font-bold text-muted-foreground uppercase tracking-[0.3em] mb-10">Our Tournament Partners</p>
                    <div className="flex flex-wrap justify-center items-center gap-12 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all">
                        {[1, 2, 3, 4, 5].map((_, i) => (
                            <div key={i} className="h-10 w-32 bg-muted rounded flex items-center justify-center text-xs font-bold text-muted-foreground">
                                PARTNER {i + 1}
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-border bg-card py-12 mt-10">
                <div className="max-w-[1200px] mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div>
                            <h3 className="font-bold mb-4">oneVone Play</h3>
                            <p className="text-sm text-muted-foreground">The ultimate platform for competitive 1v1 football. Join the leagues and rise to the top.</p>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Tournament</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-primary">Hall of Fame</a></li>
                                <li><a href="#" className="hover:text-primary">Rulebook</a></li>
                                <li><a href="#" className="hover:text-primary">Prize Distribution</a></li>
                                <li><a href="#" className="hover:text-primary">Fair Play Policy</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Community</h4>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li><a href="#" className="hover:text-primary">Discord Server</a></li>
                                <li><a href="#" className="hover:text-primary">Twitter / X</a></li>
                                <li><a href="#" className="hover:text-primary">Instagram</a></li>
                                <li><a href="#" className="hover:text-primary">YouTube</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Stay Updated</h4>
                            <p className="text-sm text-muted-foreground mb-4">Get notified about the next season.</p>
                            <div className="flex gap-2">
                                <input type="email" placeholder="Your email" className="flex-1 px-4 py-2 rounded-lg border border-border bg-background text-sm" />
                                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold">→</button>
                            </div>
                        </div>
                    </div>
                    <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
                        © 2024 oneVone Play. All Rights Reserved. FC24/25 Tournament Series.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default ChampionsLeague;
