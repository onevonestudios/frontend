"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Bell, Newspaper, Swords } from "lucide-react";
import Navbar from "@/components/Navbar";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { Card, CardContent } from "@/components/ui/card";
import { useGetFeedQuery } from "@/lib/redux/features/feed/feedApiSlice";
import { resolveAppLinkHref } from "@/lib/resolveAppLinkHref";

export default function FeedPage() {
    const { data: feed = [], isLoading } = useGetFeedQuery({ limit: 40 });

    return (
        <RouteGuard requireAuth>
            <>
                <Navbar />
                <main className="min-h-screen bg-slate-100 pb-20">
                    <div className="mx-auto max-w-5xl px-6 py-10">
                        <div className="mb-8">
                            <h1 className="text-4xl font-black tracking-tight text-slate-900">
                                Personalized Feed
                            </h1>
                            <p className="mt-3 text-sm text-slate-500">
                                Followed player matches and league updates in one place.
                            </p>
                        </div>

                        {isLoading ? (
                            <Card className="border-slate-200 bg-white">
                                <CardContent className="p-8 text-center text-slate-500">
                                    Loading your feed...
                                </CardContent>
                            </Card>
                        ) : feed.length === 0 ? (
                            <Card className="border-slate-200 bg-white">
                                <CardContent className="p-8 text-center">
                                    <Bell className="mx-auto size-10 text-slate-300" />
                                    <h2 className="mt-4 text-xl font-black text-slate-900">
                                        Nothing here yet
                                    </h2>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Follow players and leagues to personalize this feed.
                                    </p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-4">
                                {feed.map((item) => (
                                    <Link key={item.id} href={resolveAppLinkHref(item.linkUrl)}>
                                        <Card className="border-slate-200 bg-white transition-colors hover:bg-slate-50">
                                            <CardContent className="flex gap-4 p-6">
                                                <div className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                                    {item.type === "LEAGUE_UPDATE" ? (
                                                        <Newspaper className="size-5" />
                                                    ) : (
                                                        <Swords className="size-5" />
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <h2 className="text-lg font-black text-slate-900">
                                                            {item.title}
                                                        </h2>
                                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                                                            {formatDistanceToNow(new Date(item.createdAt), {
                                                                addSuffix: true,
                                                            })}
                                                        </span>
                                                    </div>
                                                    <p className="mt-2 text-sm text-slate-600">
                                                        {item.body}
                                                    </p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </>
        </RouteGuard>
    );
}
