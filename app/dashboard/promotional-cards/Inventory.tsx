import Link from "next/link";
import { Search, Store, Ticket } from "lucide-react";
import shell from "@/components/dashboard/console.module.css";
import type { PromotionalCardInstanceDto } from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";

const tabs = [
  ["ALL", "All passes"], ["AVAILABLE", "Available"], ["LISTED", "Listed"],
  ["USED", "Used"], ["SOLD", "Sold"],
] as const;

export type FilterTab = typeof tabs[number][0];

export function filterPasses(cards: PromotionalCardInstanceDto[], tab: FilterTab, search: string) {
  const query = search.trim().toLowerCase();
  return cards.filter(card => {
    if (tab === "AVAILABLE" && !["OWNED", "RESERVED"].includes(card.status)) return false;
    if (tab === "LISTED" && card.status !== "LISTED") return false;
    if (tab === "USED" && card.status !== "CONSUMED") return false;
    if (tab === "SOLD") return false; // Ownership transfers on sale.
    return !query || [card.skillTier, card.tierType, card.catalog?.label].some(value => value?.toLowerCase().includes(query));
  });
}

type Props = {
  tab: FilterTab;
  search: string;
  count?: number;
  onTab: (tab: FilterTab) => void;
  onSearch: (query: string) => void;
};

export function InventoryHeader({ tab, search, count, onTab, onSearch }: Props) {
  return (
    <>
      <div className={shell.heading}>
        <div>
          <p>Inventory</p>
          <h1>My passes<span className="text-primary">.</span></h1>
          <p>Check your league eligibility or list a VIP pass on the marketplace.</p>
        </div>
        <Link href="/store" className={shell.primary}><Store size={18} /> Browse marketplace</Link>
      </div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#101d30] p-4">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Pass status">
          {tabs.map(([id, label]) => (
            <button key={id} aria-pressed={tab === id} onClick={() => onTab(id)}
              className="rounded-full px-3 py-3 text-sm font-semibold text-white hover:bg-white/10 aria-pressed:bg-[#c4f7eb] aria-pressed:text-[#101d30]">
              {label}
            </button>
          ))}
        </div>
        <label className="flex min-w-0 flex-auto items-center gap-2 rounded-full bg-white px-4 py-3 focus-within:ring-2 focus-within:ring-primary sm:max-w-xs">
          <Search size={17} />
          <input type="search" className="min-w-0 flex-1 text-sm outline-none" aria-label="Search by tier, division or label"
            placeholder="Search by tier, division or label" value={search} onChange={event => onSearch(event.target.value)} />
        </label>
      </div>
      {count != null && (
        <p aria-live="polite" className="mb-6 flex items-center gap-2 text-sm font-semibold">
          <span className="rounded-lg bg-[#e8e2ff] p-2"><Ticket size={18} /></span>
          {count} {count === 1 ? "pass" : "passes"}
        </p>
      )}
    </>
  );
}
