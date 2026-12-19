import { Trophy } from "lucide-react";

type Props = { name: string; division?: string; tier: string; platform?: string; season: string };

export function LeagueTicket({ name, division, tier, platform, season }: Props) {
    return (
        <header className="overflow-hidden rounded-[22px] bg-[#baf4e8]">
            <div className="flex items-center gap-4 bg-[repeating-linear-gradient(115deg,transparent_0_14px,#ffffff40_14px_24px)] bg-[length:28%_100%] bg-no-repeat p-5 sm:gap-6 sm:p-8">
                <div className="grid h-16 w-14 shrink-0 place-items-center bg-[#101d30] text-[#baf4e8] [clip-path:polygon(50%_0,100%_14%,94%_68%,80%_84%,50%_100%,20%_84%,6%_68%,0_14%)] sm:h-24 sm:w-20">
                    <Trophy className="size-6 sm:size-9" />
                </div>
                <div className="min-w-0 [overflow-wrap:anywhere]">
                    <p className="text-[11px] font-bold uppercase tracking-widest">{season}</p>
                    <h1 className="mt-1 text-3xl font-extrabold leading-tight tracking-[-.065em] sm:text-5xl">
                        {name}<span aria-hidden className="text-teal-700">.</span>
                    </h1>
                    {division && <p className="mt-1 text-sm font-medium">{division} division</p>}
                </div>
            </div>
            <div className="relative flex flex-wrap items-center gap-2 border-t border-dashed border-[#101d30]/40 bg-white/40 px-5 py-3 text-xs font-semibold before:absolute before:-left-2 before:-top-2 before:size-4 before:rounded-full before:bg-white after:absolute after:-right-2 after:-top-2 after:size-4 after:rounded-full after:bg-white sm:px-8">
                <span className="rounded-full bg-[#e3d8ff] px-3 py-1">{tier}</span>
                {platform && <span>{platform}</span>}
                <span className="ml-auto rounded-full bg-[#101d30] px-3 py-1 text-[#baf4e8]">Live refresh</span>
            </div>
        </header>
    );
}
