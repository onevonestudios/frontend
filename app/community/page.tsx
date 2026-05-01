"use client";

import { useState } from "react";
import Link from "next/link";
import { 
    Users, 
    MessageCircle, 
    Twitter, 
    Youtube, 
    Twitch, 
    HelpCircle, 
    ShieldCheck, 
    ExternalLink, 
    ArrowRight,
    Gamepad2,
    Trophy,
    Heart,
    Globe
} from "lucide-react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { EXTERNAL_LINKS } from "@/lib/constants/site";
import { DonationModal } from "@/components/community/DonationModal";
import { cn } from "@/lib/utils";

export default function CommunityPage() {
    const { data: user, isLoading: isUserLoading } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [showDonationModal, setShowDonationModal] = useState(false);

    return (
        <RouteGuard>
            <div className="flex h-screen overflow-hidden bg-muted/10">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/community"
                />
                <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 flex flex-col pt-0">
                    <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
                    
                    <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
                        {/* Page Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3 text-foreground">
                                    <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                                        <Users className="size-6" />
                                    </div>
                                    Community
                                </h1>
                                <p className="text-muted-foreground mt-2 text-sm font-medium max-w-2xl">
                                    Connect with fellow players, join the conversation, and stay updated with the latest news.
                                </p>
                            </div>
                        </div>

                        {/* Hero Section */}
                        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-8 md:p-16 text-white shadow-xl shadow-indigo-500/20 group">
                            {/* Animated Background */}
                            <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10" />
                            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/10 blur-[100px] rounded-full pointer-events-none group-hover:bg-white/15 transition-colors duration-700" />
                            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-black/10 blur-[80px] rounded-full pointer-events-none" />
                            
                            <div className="relative z-10 max-w-3xl space-y-6">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 border border-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                                    <Globe className="size-3" />
                                    Official Community
                                </div>
                                <h1 className="text-4xl md:text-6xl font-black font-heading tracking-tight leading-tight drop-shadow-sm">
                                    Join the <br/>
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-white/80">1v1 League Arena</span>
                                </h1>
                                <p className="text-lg md:text-xl text-indigo-100 max-w-xl leading-relaxed font-medium">
                                    Connect with thousands of players, find matches, participate in tournaments, and climb the leaderboards. The community is waiting for you.
                                </p>
                                <div className="flex flex-wrap gap-4 pt-6">
                                    <Button asChild size="lg" className="h-14 px-8 rounded-2xl bg-white text-indigo-600 hover:bg-indigo-50 font-bold shadow-lg shadow-black/10 border-none hover:scale-105 transition-all text-base">
                                        <a href={EXTERNAL_LINKS.discord} target="_blank" rel="noopener noreferrer">
                                            <MessageCircle className="mr-2 size-5 fill-indigo-600" />
                                            Join Discord Server
                                        </a>
                                    </Button>
                                    <Button asChild size="lg" variant="outline" className="h-14 px-8 rounded-2xl bg-indigo-700/30 border-white/20 text-white hover:bg-white/10 hover:text-white hover:border-white/40 font-bold backdrop-blur-sm transition-all text-base">
                                        <Link href="/leagues">
                                            <Trophy className="mr-2 size-5" />
                                            View Tournaments
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                            
                            {/* Decorative Elements */}
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 h-full w-1/2 opacity-20 pointer-events-none hidden lg:block">
                                <Gamepad2 className="absolute right-20 top-20 size-72 rotate-12 text-white drop-shadow-2xl" />
                                <MessageCircle className="absolute right-80 bottom-20 size-32 -rotate-12 text-indigo-200" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Main Content - Socials & Channels */}
                            <div className="lg:col-span-2 space-y-8">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-1 bg-primary rounded-full" />
                                    <h2 className="text-xl font-bold font-heading">Community Channels</h2>
                                </div>
                                
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {/* Discord Card */}
                                    <Card className="sm:col-span-2 overflow-hidden border-indigo-500/20 bg-gradient-to-br from-indigo-500/5 to-indigo-500/0 shadow-sm hover:shadow-indigo-500/10 transition-all group relative">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[40px] rounded-full pointer-events-none group-hover:bg-indigo-500/20 transition-colors" />
                                        <CardHeader className="relative z-10">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-500 ring-1 ring-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                                                    <MessageCircle className="size-6" />
                                                </div>
                                                <Badge variant="outline" className="border-indigo-500/30 text-indigo-600 bg-indigo-500/10 font-bold px-3 py-1">Most Active</Badge>
                                            </div>
                                            <CardTitle className="text-xl mt-2">Discord Server</CardTitle>
                                            <CardDescription className="text-base">
                                                The heart of our community. Find instant matches, chat with players, and get live support from our team.
                                            </CardDescription>
                                        </CardHeader>
                                        <CardFooter className="relative z-10">
                                            <Button asChild className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/30 transition-all">
                                                <a href={EXTERNAL_LINKS.discord} target="_blank" rel="noopener noreferrer">
                                                    Join Server <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>

                                    {/* Twitter / X */}
                                    <Card className="hover:shadow-md transition-all hover:-translate-y-1 group bg-card/50 backdrop-blur-sm border-border/50">
                                        <CardHeader>
                                            <div className="size-12 rounded-2xl bg-black/5 flex items-center justify-center mb-4 text-black dark:text-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/20 group-hover:scale-110 transition-transform">
                                                <Twitter className="size-6" />
                                            </div>
                                            <CardTitle className="text-lg">Twitter</CardTitle>
                                            <CardDescription>Follow for latest updates, patch notes, and announcements.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between h-10 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 font-medium">
                                                <a href={EXTERNAL_LINKS.x} target="_blank" rel="noopener noreferrer">
                                                    @onevone <ExternalLink className="size-4 opacity-50" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>

                                    {/* TikTok */}
                                    <Card className="hover:shadow-md transition-all hover:-translate-y-1 group bg-card/50 backdrop-blur-sm border-border/50">
                                        <CardHeader>
                                            <div className="size-12 rounded-2xl bg-pink-500/10 flex items-center justify-center mb-4 text-pink-600 ring-1 ring-pink-500/20 group-hover:scale-110 transition-transform">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="size-6"
                                                >
                                                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                                                </svg>
                                            </div>
                                            <CardTitle className="text-lg">TikTok</CardTitle>
                                            <CardDescription>Watch viral clips, top plays, and community highlights.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between h-10 rounded-lg hover:bg-pink-500/5 font-medium">
                                                <a href={EXTERNAL_LINKS.tiktok} target="_blank" rel="noopener noreferrer">
                                                    @onevonestudios <ExternalLink className="size-4 opacity-50" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                    
                                    {/* Twitch */}
                                    <Card className="hover:shadow-md transition-all hover:-translate-y-1 group bg-card/50 backdrop-blur-sm border-border/50">
                                        <CardHeader>
                                            <div className="size-12 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4 text-purple-600 ring-1 ring-purple-500/20 group-hover:scale-110 transition-transform">
                                                <Twitch className="size-6" />
                                            </div>
                                            <CardTitle className="text-lg">Twitch</CardTitle>
                                            <CardDescription>Watch live tournaments, dev streams, and featured matches.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between h-10 rounded-lg hover:bg-purple-500/5 font-medium">
                                                <a href={EXTERNAL_LINKS.twitch} target="_blank" rel="noopener noreferrer">
                                                    onevonestudios <ExternalLink className="size-4 opacity-50" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>

                                    {/* YouTube */}
                                    <Card className="hover:shadow-md transition-all hover:-translate-y-1 group bg-card/50 backdrop-blur-sm border-border/50">
                                        <CardHeader>
                                            <div className="size-12 rounded-2xl bg-red-500/10 flex items-center justify-center mb-4 text-red-600 ring-1 ring-red-500/20 group-hover:scale-110 transition-transform">
                                                <Youtube className="size-6" />
                                            </div>
                                            <CardTitle className="text-lg">YouTube</CardTitle>
                                            <CardDescription>Detailed tutorials, guides, VODs, and match replays.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between h-10 rounded-lg hover:bg-red-500/5 font-medium">
                                                <a href={EXTERNAL_LINKS.youtube} target="_blank" rel="noopener noreferrer">
                                                    OneVOne Gaming <ExternalLink className="size-4 opacity-50" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </div>
                            </div>

                            {/* Sidebar - Guidelines & Support */}
                            <div className="space-y-6">
                                <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                            <ShieldCheck className="size-5 text-emerald-500" />
                                            Code of Conduct
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-5">
                                        <div className="flex gap-4 group">
                                            <div className="size-8 rounded-lg bg-muted flex items-center justify-center font-bold text-muted-foreground text-sm group-hover:bg-primary/10 group-hover:text-primary transition-colors">01</div>
                                            <div className="space-y-1">
                                                <p className="font-medium text-sm">Respect Everyone</p>
                                                <p className="text-xs text-muted-foreground leading-relaxed">Harassment, hate speech, and toxicity are strictly prohibited.</p>
                                            </div>
                                        </div>
                                        <Separator className="bg-border/50" />
                                        <div className="flex gap-4 group">
                                            <div className="size-8 rounded-lg bg-muted flex items-center justify-center font-bold text-muted-foreground text-sm group-hover:bg-primary/10 group-hover:text-primary transition-colors">02</div>
                                            <div className="space-y-1">
                                                <p className="font-medium text-sm">Fair Play</p>
                                                <p className="text-xs text-muted-foreground leading-relaxed">Cheating, smurfing, or exploiting bugs results in an immediate ban.</p>
                                            </div>
                                        </div>
                                        <Separator className="bg-border/50" />
                                        <div className="flex gap-4 group">
                                            <div className="size-8 rounded-lg bg-muted flex items-center justify-center font-bold text-muted-foreground text-sm group-hover:bg-primary/10 group-hover:text-primary transition-colors">03</div>
                                            <div className="space-y-1">
                                                <p className="font-medium text-sm">Account Safety</p>
                                                <p className="text-xs text-muted-foreground leading-relaxed">Never share your password. Staff will never ask for your credentials.</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                    <CardFooter>
                                        <Button variant="ghost" className="w-full justify-between text-muted-foreground hover:text-foreground group" asChild>
                                            <Link href="/rules">
                                                Read full guidelines <ArrowRight className="size-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>

                                <Card className="bg-gradient-to-br from-primary/5 to-primary/0 border-primary/10 shadow-sm relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[40px] rounded-full pointer-events-none" />
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                            <HelpCircle className="size-5 text-primary" />
                                            Need Help?
                                        </CardTitle>
                                        <CardDescription>
                                            Having trouble with your account or a match?
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                                            Our dedicated support team is available 24/7 to assist you with any issues you might encounter.
                                        </p>
                                        <Button className="w-full rounded-xl font-bold shadow-lg shadow-primary/10" variant="outline" asChild>
                                            <Link href="/support">
                                                Contact Support
                                            </Link>
                                        </Button>
                                    </CardContent>
                                </Card>
                                
                                <div className="rounded-[1.5rem] bg-gradient-to-br from-orange-500/10 via-pink-500/10 to-purple-500/10 p-6 border border-white/20 dark:border-white/5 relative overflow-hidden group hover:shadow-lg transition-all">
                                    <div className="absolute inset-0 bg-white/40 dark:bg-black/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="p-2 bg-white rounded-full shadow-sm">
                                                <Heart className="size-5 text-pink-500 fill-pink-500 animate-pulse" />
                                            </div>
                                            <h3 className="font-bold text-foreground">Support Us</h3>
                                        </div>
                                        <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
                                            Love what we're building? Your contribution helps us keep the servers running and develop new features for the community.
                                        </p>
                                        <Button 
                                            size="lg" 
                                            className="w-full bg-gradient-to-r from-orange-500 to-pink-600 hover:from-orange-600 hover:to-pink-700 text-white border-none rounded-xl font-bold shadow-lg shadow-pink-500/20 hover:scale-[1.02] transition-transform"
                                            onClick={() => setShowDonationModal(true)}
                                        >
                                            <Heart className="size-4 mr-2 fill-white/20" />
                                            Donate Now
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <DonationModal open={showDonationModal} onOpenChange={setShowDonationModal} />
                </main>
            </div>
        </RouteGuard>
    );
}