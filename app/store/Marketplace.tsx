import { ArrowUpRight, Coins, Info, Loader2, Search, SlidersHorizontal, Trophy } from "lucide-react";
import Link from "next/link";
import type { MarketplaceListingDto } from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import s from "./store.module.css";

export function StoreHeading({ balance }: { balance?: number }) {
  return (
    <header className={s.intro}>
      <div>
        <p>Community marketplace</p>
        <h1>Pass store<span>.</span></h1>
        <p>Browse VIP passes listed by players and buy with wallet coins.</p>
      </div>
      <Link href="/wallet">
        <Coins size={20} />
        <div>Wallet balance<strong>{balance == null ? "—" : `${balance.toLocaleString("en-US")} coins`}</strong></div>
        <ArrowUpRight size={18} />
      </Link>
    </header>
  );
}

export function StoreToolbar({ total, count, search, onSearch, expanded, toggle, filters }: {
  total: number; count: number; search: string; onSearch: (value: string) => void;
  expanded: boolean; toggle: () => void; filters: number;
}) {
  return (
    <div className={s.toolbar}>
      <h2>Live listings<span>.</span> <small>{count === total ? count : `${count} of ${total}`}</small></h2>
      <label><Search size={17} />
        <input type="search" aria-label="Search passes" placeholder="Search tier or division" value={search} onChange={e => onSearch(e.target.value)} />
      </label>
      <button aria-expanded={expanded} onClick={toggle}>
        <SlidersHorizontal size={16} /> Filters{filters > 0 && ` (${filters})`}
      </button>
    </div>
  );
}

export function Listings({ items, loading, failed, filtered, reset, viewerId, processing, details, buy }: {
  items: MarketplaceListingDto[]; loading: boolean; failed: boolean; filtered: boolean;
  reset: () => void; viewerId?: string; processing: string | null;
  details: (item: MarketplaceListingDto) => void; buy: (item: MarketplaceListingDto) => void;
}) {
  if (loading) return <p className={s.message} role="status">Loading passes…</p>;
  if (failed) return <p className={s.message} role="alert">Couldn’t load the marketplace. Please try again later.</p>;
  if (!items.length) return (
    <div className={s.message}>
      {filtered ? <>No passes match your search or filters. <button onClick={reset}>Clear all</button></>
        : "No passes listed yet. Check back for new listings."}
    </div>
  );
  return (
    <div className={s.listings}>
      {items.map(item => {
        const { cardInstance: card, seller, priceCoins } = item;
        const own = !!viewerId && viewerId === seller.id;
        const busy = processing === item.id;
        const league = card.tierType.toUpperCase() === "LEAGUE";
        return (
          <article key={item.id} className={s.ticket} data-tier={league ? "CHAMPIONS" : card.skillTier.toUpperCase()}>
            <div className={s.face}>
              <div className={s.top}>
                <span><Trophy size={24} /></span>
                VIP pass
                <button aria-label="Pass details" onClick={() => details(item)}><Info size={19} /></button>
              </div>
              <h3>{league ? "Champions" : card.skillTier.toLowerCase()}</h3>
              <p>{card.tierType.toLowerCase()} · {seller.profile?.displayName || "Player"}</p>
              <div className={s.code}>{card.verificationCode}</div>
            </div>
            <footer>
              <strong>{priceCoins.toLocaleString("en-US")} <small>coins</small></strong>
              <button disabled={own || busy} onClick={() => buy(item)}>
                {busy ? <Loader2 aria-label="Starting purchase" className="animate-spin" size={18} />
                  : own ? "Your listing" : <>Buy now <ArrowUpRight size={16} /></>}
              </button>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
