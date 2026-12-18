import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";
import s from "./story.module.css";

const passes = [
  { skillTier: "CHAMPIONS", tierType: "LEAGUE", valueCoins: 15000, status: "OWNED", label: "Champions League Pass" },
  { skillTier: "ELITE", tierType: "PREMIER", valueCoins: 5000, status: "LISTED", label: "Elite Premier Pass" },
  { skillTier: "ADVANCED", tierType: "CONFERENCE", valueCoins: 2500, status: "OWNED", label: "Advanced Conference Pass" },
  { skillTier: "INTERMEDIATE", tierType: "REGIONAL", valueCoins: 1000, status: "RESERVED", label: "Intermediate Regional Pass" },
];

export default function DigitalAssets() {
  return (
    <section data-scene="" id="digital-assets" aria-labelledby="assets-title"
      className={s.vault}>
      <div className="mx-auto max-w-7xl px-6">
        <header className={s.vaultHeader}>
          <div>
            <p className={s.label}>07 / Digital Assets <span data-ball="" aria-hidden="true" /></p>
            <h2 id="assets-title">
              Mint, Trade, and<br />
              <span className="text-gradient-primary">Surrender Cards</span>
            </h2>
          </div>
          <p>Finish in the top three to mint a promotional card. Surrender it to move up a division or trade it on the marketplace.</p>
          <Link className={s.cta} href="/store">Visit store <ArrowUpRight size={18} /></Link>
        </header>
        <ul aria-label="Promotional cards" className={`${s.lineup} grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4`}>
          {passes.map(pass => (
            <li key={pass.skillTier} className={s.slot} aria-label={pass.label}>
              <PromotionalCardVIP {...pass} currency="USD"
                className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
