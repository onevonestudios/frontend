"use client";

import { useState } from "react";
import { Loader2, Mail, CheckCircle, ArrowRight, ShieldCheck, Trophy, Globe, Zap, Gamepad2, Users, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";

export default function WaitlistPage() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !email.includes("@")) {
            toast.error("Please enter a valid email address");
            return;
        }

        setIsLoading(true);

        // Simulate API call
        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            setIsSubmitted(true);
            toast.success("You've been added to the waitlist!");
        } catch (error) {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/20">
            <Navbar />

            <main className="flex-1 flex flex-col">
                {/* Hero Section */}
                <div className="relative flex-1 flex flex-col items-center justify-center py-20 px-4 md:px-6 overflow-hidden">
                    {/* Background Effects */}
                    <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20 pointer-events-none" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />

                    <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-4">
                            <Star className="size-3.5 fill-primary" />
                            Early Access Opening Soon
                        </div>

                        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black font-heading tracking-tighter leading-[0.9]">
                            The Future of <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-500 to-indigo-600">Competitive Gaming</span>
                        </h1>

                        <p className="text-lg md:text-2xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
                            Join the exclusive waitlist for oneVoneStudios. Compete in leagues, climb the ranks, and earn real rewards in the ultimate esports ecosystem.
                        </p>

                        <div className="max-w-md mx-auto w-full pt-4">
                            {isSubmitted ? (
                                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-300">
                                    <div className="size-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle className="size-8" />
                                    </div>
                                    <h3 className="text-2xl font-black font-heading text-foreground mb-2">You're on the list!</h3>
                                    <p className="text-muted-foreground font-medium">
                                        We'll notify you at <span className="text-foreground font-bold">{email}</span> as soon as your spot is ready.
                                    </p>
                                    <Button 
                                        variant="ghost" 
                                        className="mt-6 font-bold uppercase tracking-wider"
                                        onClick={() => { setIsSubmitted(false); setEmail(""); }}
                                    >
                                        Register another email
                                    </Button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="relative group">
                                    <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                                    <div className="relative flex p-2 bg-card border border-white/10 rounded-2xl shadow-2xl">
                                        <div className="relative flex-1">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-muted-foreground pointer-events-none" />
                                            <Input
                                                type="email"
                                                placeholder="Enter your email address"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full h-14 pl-12 pr-4 bg-transparent border-none focus-visible:ring-0 text-base placeholder:text-muted-foreground/50 rounded-xl"
                                                required
                                            />
                                        </div>
                                        <Button 
                                            type="submit" 
                                            disabled={isLoading}
                                            className="h-14 px-8 rounded-xl font-black uppercase tracking-wider text-sm bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 shrink-0"
                                        >
                                            {isLoading ? (
                                                <Loader2 className="size-5 animate-spin" />
                                            ) : (
                                                <span className="flex items-center gap-2">
                                                    Join <ArrowRight className="size-4" />
                                                </span>
                                            )}
                                        </Button>
                                    </div>
                                    <p className="mt-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                                        Limited spots available for the beta release.
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="bg-card/30 border-y border-white/5 backdrop-blur-sm relative z-10">
                    <div className="max-w-7xl mx-auto px-6 py-20">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                            <div className="bg-card/50 border border-white/5 p-8 rounded-3xl hover:bg-card/80 transition-all hover:-translate-y-1 group">
                                <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Trophy className="size-7" />
                                </div>
                                <h3 className="text-xl font-black font-heading mb-3 text-foreground">Competitive Leagues</h3>
                                <p className="text-muted-foreground font-medium leading-relaxed">
                                    Join structured seasonal leagues with promotion and relegation. Climb from rookie to elite tiers.
                                </p>
                            </div>
                            <div className="bg-card/50 border border-white/5 p-8 rounded-3xl hover:bg-card/80 transition-all hover:-translate-y-1 group">
                                <div className="size-14 rounded-2xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Users className="size-7" />
                                </div>
                                <h3 className="text-xl font-black font-heading mb-3 text-foreground">Global Community</h3>
                                <p className="text-muted-foreground font-medium leading-relaxed">
                                    Connect with thousands of players worldwide. Find rivals, teammates, and join the conversation.
                                </p>
                            </div>
                            <div className="bg-card/50 border border-white/5 p-8 rounded-3xl hover:bg-card/80 transition-all hover:-translate-y-1 group">
                                <div className="size-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Zap className="size-7" />
                                </div>
                                <h3 className="text-xl font-black font-heading mb-3 text-foreground">Instant Rewards</h3>
                                <p className="text-muted-foreground font-medium leading-relaxed">
                                    Compete for real prize pools. Secure, automated payments and transparent earnings tracking.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Social Proof */}
                <div className="bg-background py-20 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    <div className="max-w-4xl mx-auto px-6 text-center">
                        <h2 className="text-3xl md:text-4xl font-black font-heading mb-12">Join the Revolution</h2>
                        <div className="flex flex-wrap justify-center gap-4 md:gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                           {/* Placeholder logos or stats */}
                           <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10">
                               <Globe className="size-5" />
                               <span className="font-bold text-sm">Global Reach</span>
                           </div>
                           <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10">
                               <ShieldCheck className="size-5" />
                               <span className="font-bold text-sm">Verified Skill</span>
                           </div>
                           <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10">
                               <Gamepad2 className="size-5" />
                               <span className="font-bold text-sm">Cross-Platform</span>
                           </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
