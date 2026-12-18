import Link from "next/link";
import { ArrowUpRight, BookOpen, UserRound, Wallet } from "lucide-react";
import { SheetClose } from "@/components/ui/sheet";
import type { UserNavItem } from "./DashboardSidebar";
import s from "./console.module.css";

type Props = {
  items: UserNavItem[];
  activePath?: string | null;
  newPlayer: boolean;
  collapsed?: boolean;
  mobile?: boolean;
};

export function PlayerMenu({ items, activePath, newPlayer, collapsed, mobile }: Props) {
  const account = [
    { href: "/profile", label: "Profile", icon: UserRound },
    { href: "/wallet", label: "Wallet", icon: Wallet },
  ];
  const playPaths = ["/dashboard", "/my-leagues", "/leagues", "/champions-league/bracket", "/dashboard/match-room", "/stats"];
  const play = items.filter(item => playPaths.includes(item.href));
  if (newPlayer) play.unshift({ href: "/getting-started", label: "Getting started", icon: BookOpen });
  const groups = [
    { label: "Play", links: play },
    { label: "Explore", links: items.filter(item => !playPaths.includes(item.href)) },
    { label: "Account", links: account },
  ];
  return (
    <nav aria-label="Player menu" className={s.menu} data-compact={collapsed || undefined}>
      {groups.map(({ label, links }, index) => links.length > 0 && (
        <div key={label}>
          {!collapsed && <p><span aria-hidden="true">0{index + 1}</span>{label}</p>}
          {links.map(({ href, label, icon: Icon }) => {
            const link = (
              <Link key={href} href={href} aria-current={href === activePath ? "page" : undefined}
                title={collapsed ? label : undefined} aria-label={label}>
                <Icon size={18} strokeWidth={1.8} aria-hidden />
                {!collapsed && label}
                {!collapsed && activePath === href && <ArrowUpRight size={16} aria-hidden />}
              </Link>
            );
            return mobile ? <SheetClose key={href} asChild>{link}</SheetClose> : link;
          })}
        </div>
      ))}
    </nav>
  );
}

export function RankPass({ tier, points, newPlayer, collapsed }: {
  tier?: string | null;
  points: number;
  newPlayer: boolean;
  collapsed: boolean;
}) {
  const rank = newPlayer ? "Rookie" : tier ? tier[0] + tier.slice(1).toLowerCase() : "Unranked";
  const path = newPlayer ? "/getting-started" : "/stats";
  const score = points.toLocaleString("en-US");
  return (
    <Link href={path} className={s.pass} data-compact={collapsed || undefined}
      aria-label={`${rank} · ${newPlayer ? "Getting started" : `${score} pts · View stats`}`}>
      <span className={s.emblem} aria-hidden="true">1V1</span>
      {!collapsed && (
        <div>
          <small>Player pass</small>
          <strong>{rank}</strong>
          <span>{newPlayer ? "Get started" : `${score} pts`}</span>
        </div>
      )}
      {!collapsed && <ArrowUpRight size={17} aria-hidden />}
    </Link>
  );
}
