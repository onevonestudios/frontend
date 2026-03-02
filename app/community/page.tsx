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
    Heart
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

export default function CommunityPage() {
    const { data: user } = useGetMeQuery();
    const isNewUser = !user?.profile?.displayName;
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
    const [showDonationModal, setShowDonationModal] = useState(false);

    return (
        <RouteGuard>
            <div className="min-h-screen bg-background flex">
                <DashboardSidebar
                    isCollapsed={isLeftCollapsed}
                    setIsCollapsed={setIsLeftCollapsed}
                    isNewUser={isNewUser}
                    activePath="/community"
                />
                <main className="flex-1 overflow-auto bg-muted/5">
                    <DashboardHeader user={user} isUserLoading={false} isNewUser={isNewUser} />
                    
                    <div className="container max-w-6xl mx-auto p-6 space-y-8">
                        {/* Hero Section */}
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/90 to-primary p-8 md:p-12 text-primary-foreground shadow-lg">
                            <div className="relative z-10 max-w-2xl space-y-4">
                                <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30 border-none backdrop-blur-sm">
                                    Official Community
                                </Badge>
                                <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight">
                                    Join the 1v1 League
                                </h1>
                                <p className="text-lg text-primary-foreground/90 max-w-xl leading-relaxed">
                                    Connect with thousands of players, find matches, participate in tournaments, and climb the leaderboards. The community is waiting for you.
                                </p>
                                <div className="flex flex-wrap gap-4 pt-4">
                                    <Button asChild size="lg" variant="secondary" className="font-bold rounded-xl shadow-sm">
                                        <a href={EXTERNAL_LINKS.discord} target="_blank" rel="noopener noreferrer">
                                            <MessageCircle className="mr-2 size-5" />
                                            Join Discord Server
                                        </a>
                                    </Button>
                                    <Button asChild size="lg" variant="outline" className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground font-bold rounded-xl">
                                        <Link href="/tournaments">
                                            <Trophy className="mr-2 size-5" />
                                            View Tournaments
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                            
                            {/* Decorative background elements */}
                            <div className="absolute right-0 top-0 h-full w-1/2 opacity-10 pointer-events-none">
                                <Gamepad2 className="absolute right-10 top-10 size-64 rotate-12" />
                                <Users className="absolute right-40 bottom-10 size-32 -rotate-12" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Main Content - Socials & Channels */}
                            <div className="lg:col-span-2 space-y-6">
                                <h2 className="text-2xl font-bold font-heading flex items-center gap-2">
                                    <Users className="size-6 text-primary" />
                                    Community Channels
                                </h2>
                                
                                <div className="grid sm:grid-cols-2 gap-4">
                                    {/* Discord Card */}
                                    <Card className="sm:col-span-2 overflow-hidden border-indigo-500/20 shadow-sm hover:shadow-md transition-shadow group">
                                        <div className="h-2 bg-indigo-500 w-full" />
                                        <CardHeader>
                                            <div className="flex items-center justify-between">
                                                <div className="p-2 bg-indigo-500/10 rounded-xl text-indigo-500">
                                                    <MessageCircle className="size-6" />
                                                </div>
                                                <Badge variant="outline" className="border-indigo-500/30 text-indigo-500 bg-indigo-500/5">Most Active</Badge>
                                            </div>
                                            <CardTitle className="mt-4">Discord Server</CardTitle>
                                            <CardDescription>
                                                The heart of our community. Find matches, chat with players, and get support.
                                            </CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl group-hover:translate-y-[-2px] transition-transform">
                                                <a href={EXTERNAL_LINKS.discord} target="_blank" rel="noopener noreferrer">
                                                    Join Server <ArrowRight className="ml-2 size-4" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>

                                    {/* Twitter / X */}
                                    <Card className="hover:shadow-md transition-shadow group">
                                        <CardHeader>
                                            <div className="size-10 rounded-xl bg-black/5 flex items-center justify-center mb-4 text-black dark:text-white dark:bg-white/10">
                                                <Twitter className="size-5" />
                                            </div>
                                            <CardTitle className="text-lg">Twitter</CardTitle>
                                            <CardDescription>Follow for latest updates and announcements.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between group-hover:bg-muted">
                                                <a href={EXTERNAL_LINKS.x} target="_blank" rel="noopener noreferrer">
                                                    @onevone <ExternalLink className="size-4" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>

                                    {/* TikTok */}
                                    <Card className="hover:shadow-md transition-shadow group">
                                        <CardHeader>
                                            <div className="size-10 rounded-xl bg-black/5 flex items-center justify-center mb-4 text-black dark:text-white dark:bg-white/10">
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
                                                    className="size-5"
                                                >
                                                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                                                </svg>
                                            </div>
                                            <CardTitle className="text-lg">TikTok</CardTitle>
                                            <CardDescription>Viral clips, highlights, and community moments.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between group-hover:bg-muted">
                                                <a href={EXTERNAL_LINKS.tiktok} target="_blank" rel="noopener noreferrer">
                                                    @onevonestudios <ExternalLink className="size-4" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                    
                                    {/* Twitch */}
                                    <Card className="hover:shadow-md transition-shadow group">
                                        <CardHeader>
                                            <div className="size-10 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4 text-purple-600">
                                                <Twitch className="size-5" />
                                            </div>
                                            <CardTitle className="text-lg">Twitch</CardTitle>
                                            <CardDescription>Watch live tournaments and featured matches.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between group-hover:bg-muted">
                                                <a href={EXTERNAL_LINKS.twitch} target="_blank" rel="noopener noreferrer">
                                                    onevone_tv <ExternalLink className="size-4" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>

                                    {/* YouTube */}
                                    <Card className="hover:shadow-md transition-shadow group">
                                        <CardHeader>
                                            <div className="size-10 rounded-xl bg-red-500/10 flex items-center justify-center mb-4 text-red-600">
                                                <Youtube className="size-5" />
                                            </div>
                                            <CardTitle className="text-lg">YouTube</CardTitle>
                                            <CardDescription>Tutorials, guides, and match replays.</CardDescription>
                                        </CardHeader>
                                        <CardFooter>
                                            <Button asChild variant="ghost" className="w-full justify-between group-hover:bg-muted">
                                                <a href={EXTERNAL_LINKS.youtube} target="_blank" rel="noopener noreferrer">
                                                    OneVOne Gaming <ExternalLink className="size-4" />
                                                </a>
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                </div>
                            </div>

                            {/* Sidebar - Guidelines & Support */}
                            <div className="space-y-6">
                                <Card className="bg-card/50 backdrop-blur-sm border-muted">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <ShieldCheck className="size-5 text-green-500" />
                                            Community Guidelines
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex gap-3 text-sm">
                                            <div className="min-w-6 font-bold text-muted-foreground">01</div>
                                            <p className="text-muted-foreground">Be respectful to all players. Harassment and toxicity are not tolerated.</p>
                                        </div>
                                        <Separator />
                                        <div className="flex gap-3 text-sm">
                                            <div className="min-w-6 font-bold text-muted-foreground">02</div>
                                            <p className="text-muted-foreground">Play fair. Cheating or exploiting bugs will result in an immediate ban.</p>
                                        </div>
                                        <Separator />
                                        <div className="flex gap-3 text-sm">
                                            <div className="min-w-6 font-bold text-muted-foreground">03</div>
                                            <p className="text-muted-foreground">Keep account details private. Staff will never ask for your password.</p>
                                        </div>
                                    </CardContent>
                                    <CardFooter>
                                        <Button variant="link" className="px-0 text-primary w-full justify-start" asChild>
                                            <Link href="/rules">
                                                Read full code of conduct <ArrowRight className="ml-2 size-3" />
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>

                                <Card className="bg-primary/5 border-primary/10">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <HelpCircle className="size-5 text-primary" />
                                            Need Help?
                                        </CardTitle>
                                        <CardDescription>
                                            Having trouble with your account or a match?
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            Our support team is available 24/7 to assist you with any issues.
                                        </p>
                                        <Button className="w-full rounded-xl" variant="outline" asChild>
                                            <a href={EXTERNAL_LINKS.support} target="_blank" rel="noopener noreferrer">
                                                Contact Support
                                            </a>
                                        </Button>
                                    </CardContent>
                                </Card>
                                
                                <div className="rounded-2xl bg-gradient-to-br from-orange-500/10 to-pink-500/10 p-6 border border-orange-500/10">
                                    <div className="flex items-center gap-3 mb-3">
                                        <Heart className="size-5 text-pink-500 fill-pink-500" />
                                        <h3 className="font-bold text-foreground">Support the Platform</h3>
                                    </div>
                                    <p className="text-sm text-muted-foreground mb-4">
                                        Love what we're building? Your support helps us keep the servers running and develop new features.
                                    </p>
                                    <Button 
                                        size="sm" 
                                        className="w-full bg-gradient-to-r from-orange-500 to-pink-600 hover:from-orange-600 hover:to-pink-700 text-white border-none rounded-xl"
                                        onClick={() => setShowDonationModal(true)}
                                    >
                                        Support the Platform
                                    </Button>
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
