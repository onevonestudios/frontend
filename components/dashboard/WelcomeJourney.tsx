"use client";

import Link from "next/link";
import {
    Handshake,
    Compass,
    MessageSquare,
    Trophy,
    Flag
} from "lucide-react";

export const WelcomeJourney = () => {
    return (
        <div className="p-8 space-y-12 max-w-5xl mx-auto">
            {/* Welcome Section */}
            <section className="text-center py-10">
                <div className="mb-6 flex justify-center">
                    <div className="relative">
                        <div className="w-32 h-32 bg-primary/10 rounded-3xl rotate-6 flex items-center justify-center">
                            <Handshake className="w-16 h-16 text-primary -rotate-6" />
                        </div>
                        <div className="absolute -top-4 -right-4 w-12 h-12 bg-accent-coral/20 rounded-full blur-xl animate-pulse" />
                        <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-accent-purple/20 rounded-full blur-xl animate-pulse delay-700" />
                    </div>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 font-heading tracking-tight">
                    Welcome, <span className="text-primary">Future Champion!</span>
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed text-lg">
                    We're thrilled to have you here. Your competitive journey is better with friends.
                    Let's get you settled into the community.
                </p>
            </section>

            {/* Steps Section */}
            <section className="space-y-8">
                {/* Step 1 */}
                <div className="relative flex gap-8 items-start group">
                    <div className="absolute left-7 top-14 bottom-[-32px] w-px border-l-2 border-dashed border-primary/30" />
                    <div className="relative z-10 w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg shadow-primary/20 flex-shrink-0 transition-transform group-hover:scale-110">1</div>
                    <div className="bg-card/40 backdrop-blur-sm border border-border/50 p-8 rounded-3xl shadow-sm flex-1 hover:border-primary/30 transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-foreground mb-1 font-heading">Explore Leagues</h3>
                                <p className="text-muted-foreground">From casual free-entry tiers to professional stakes.</p>
                            </div>
                            <Compass className="w-8 h-8 text-primary" />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/leagues"
                                className="px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-sm"
                            >
                                Browse Leagues
                            </Link>
                            <Link
                                href="/getting-started"
                                className="px-6 py-2.5 bg-muted/50 border border-border/50 text-foreground rounded-xl font-bold text-sm hover:bg-muted transition-all inline-block"
                            >
                                Learn About Tiers
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Step 2 */}
                <div className="relative flex gap-8 items-start group">
                    <div className="absolute left-7 top-14 bottom-[-32px] w-px border-l-2 border-dashed border-accent-purple/30" />
                    <div className="relative z-10 w-14 h-14 bg-accent-purple text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg shadow-purple-500/20 flex-shrink-0 transition-transform group-hover:scale-110">2</div>
                    <div className="bg-card/40 backdrop-blur-sm border border-border/50 p-8 rounded-3xl shadow-sm flex-1 hover:border-accent-purple/30 transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-foreground mb-1 font-heading">Find Your Community</h3>
                                <p className="text-muted-foreground">Connect with players, join clubs, and find a mentor.</p>
                            </div>
                            <MessageSquare className="w-8 h-8 text-accent-purple" />
                        </div>
                        <div className="flex gap-3">
                            <button className="px-6 py-2.5 bg-accent-purple text-white rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-sm">
                                Join Discord
                            </button>
                        </div>
                    </div>
                </div>

                {/* Step 3 */}
                <div className="relative flex gap-8 items-start group">
                    <div className="relative z-10 w-14 h-14 bg-accent-coral text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg shadow-coral-500/20 flex-shrink-0 transition-transform group-hover:scale-110">3</div>
                    <div className="bg-gradient-to-br from-primary/5 via-accent-coral/5 to-accent-purple/5 p-10 rounded-3xl border-2 border-dashed border-border/50 flex-1 hover:border-primary/30 transition-all">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-2xl font-bold text-foreground flex items-center gap-2 font-heading">
                                    <Trophy className="w-6 h-6 text-primary" />
                                    Active Leagues
                                </h3>
                                <p className="text-muted-foreground mt-1">This is where your competitive history begins.</p>
                            </div>
                        </div>
                        <div className="text-center py-12">
                            <div className="w-20 h-20 rounded-full bg-card flex items-center justify-center mx-auto mb-6 shadow-md border border-border/50">
                                <Flag className="w-10 h-10 text-primary" />
                            </div>
                            <h4 className="text-xl font-bold text-foreground mb-4 font-heading">Ready for your first match?</h4>
                            <Link
                                href="/leagues"
                                className="inline-block px-12 py-4 bg-primary hover:scale-105 transform text-primary-foreground rounded-2xl font-bold text-lg transition-all shadow-lg hover:shadow-primary/40 uppercase tracking-widest font-heading"
                            >
                                Discover Your First League
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
