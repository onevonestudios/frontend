import Link from "next/link";
import { ArrowUpRight, Radio, Wallet } from "lucide-react";
import s from "./playerBar.module.css";

const destinations: Record<string, string> = {
  "/profile": "Profile",
  "/wallet": "Wallet",
  "/getting-started": "Getting started",
  "/dashboard/promotional-cards": "Promo cards",
  "/support": "Support",
};

export function PlayerLocation({ path, label }: { path: string; label?: string }) {
  const current = label || destinations[path] || (path.startsWith("/league/") ? "League details" : "Player hub");
  return (
    <nav aria-label="Current location" className={s.location}>
      <Link href="/dashboard" aria-label="Player dashboard"><i aria-hidden />Console</Link>
      <span aria-current="page">{current}</span>
    </nav>
  );
}

export function PlayerShortcuts({ balance }: { balance?: number }) {
  const coins = balance == null ? null : balance.toLocaleString("en-US");
  return (
    <nav className={s.shortcuts} aria-label="Player shortcuts">
      <Link href="/watch" className={s.watch} aria-label="Watch matches">
        <Radio size={17} aria-hidden /> Watch <ArrowUpRight size={14} aria-hidden />
      </Link>
      <Link href="/wallet" className={s.wallet} aria-label={coins === null ? "Wallet" : `Wallet: ${coins} coins`}>
        <Wallet size={17} aria-hidden />
        <span>{coins ?? "Wallet"}</span>
        {coins !== null && <small>coins</small>}
      </Link>
    </nav>
  );
}
