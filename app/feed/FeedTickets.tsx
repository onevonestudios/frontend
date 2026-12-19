import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ArrowUpRight, Bell, Newspaper, Swords } from "lucide-react";
import board from "@/components/dashboard/leagueBoard.module.css";
import type { FeedItem } from "@/lib/redux/features/feed/feedApiSlice";
import { resolveAppLinkHref } from "@/lib/resolveAppLinkHref";

export function FeedTickets({ items, loading, failed, retry }: {
    items: FeedItem[];
    loading?: boolean;
    failed?: boolean;
    retry: () => void;
}) {
    if (loading) return <p role="status" className={board.message}>Loading your feed…</p>;
    if (failed && !items.length) {
        return <div className={board.message} role="alert">
            Could not load your feed.
            <button onClick={retry}>Try again</button>
        </div>;
    }
    if (!items.length) {
        return <div className={`${board.message} rounded-[20px] bg-[#eff8f6]`}>
            <Bell aria-hidden />
            <strong>Nothing here yet</strong>
            Follow players and leagues to personalize this feed.
        </div>;
    }
    return (
        <ul className="grid items-start gap-4 lg:grid-cols-2">
            {items.map((item) => {
                const league = item.type === "LEAGUE_UPDATE";
                const Icon = league ? Newspaper : Swords;
                return (
                    <li key={item.id} className={board.section}>
                        <Link href={resolveAppLinkHref(item.linkUrl)}
                            className={`group block rounded-[19px] ${league ? "bg-[#e3d8ff]" : "bg-[#baf4e8]"}`}>
                            <div className={board.body}>
                                <span className={`${board.crest} text-white`}><Icon aria-hidden /></span>
                                <div>
                                    <p>{league ? "League update" : "Player match"}</p>
                                    <h2 className="mt-1 text-xl font-extrabold leading-tight tracking-[-.05em] [overflow-wrap:anywhere] sm:text-2xl">{item.title}</h2>
                                </div>
                                <ArrowUpRight aria-hidden className="group-hover:translate-x-0.5" />
                            </div>
                            <p className="px-[5%] pb-5 text-sm leading-relaxed [overflow-wrap:anywhere]">{item.body}</p>
                            <div className={board.stub}>
                                <time dateTime={item.createdAt}>{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</time>
                            </div>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
