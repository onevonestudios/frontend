import Link from "next/link";
import { ArrowUpRight, ChevronRight, Trophy } from "lucide-react";
import type { League, SkillTier } from "@/types";
import {
  canRegisterWithSeasonEligibility, getLeaguePath, getLeaguePricing,
  PLATFORM_LABELS, SKILL_TIER_CONFIG, type MySeasonEligibilityForRegistration,
} from "@/types/league";
import d from "./discovery.module.css";

function Cup() {
  return (
    <svg className={d.cup} viewBox="0 0 440 276" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="cup-metal">
          {["#122034", "#778897", "#fff", "#e5f3f5", "#71818f", "#28374a", "#fff", "#91aaa9", "#132437"].map((color, i) =>
            <stop key={i} offset={i / 8} stopColor={color} />
          )}
        </linearGradient>
        <linearGradient id="cup-glass" x2="0.3" y2="1">
          <stop stopColor="white" stopOpacity=".8" /><stop offset=".45" stopColor="white" stopOpacity="0" />
          <stop offset=".47" stopColor="#062434" stopOpacity=".34" /><stop offset="1" stopColor="#00d8b2" stopOpacity=".55" />
        </linearGradient>
        <path id="cup-bowl" d="M153 49Q160 153 212 165L205 192L181 202H279L255 192L248 165Q300 153 307 49Z" />
      </defs>
      <ellipse cx="231" cy="256" rx="97" ry="7" fill="#102535" opacity=".08" />
      <circle cx="228" cy="136" r="112" fill="hsl(var(--primary))" />
      <g transform="rotate(-16 228 130)" stroke="#16253a">
        <ellipse cx="228" cy="130" rx="205" ry="49" strokeDasharray="6 6" />
        <circle cx="28" cy="119" r="7" fill="hsl(var(--accent-coral))" />
      </g>
      <g transform="rotate(10 230 136)" stroke="#132033" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M169 77Q59 44 189 145M291 77Q401 44 271 145" strokeWidth="15" />
        <path d="M169 77Q59 44 189 145M291 77Q401 44 271 145" stroke="url(#cup-metal)" strokeWidth="12" />
        <use href="#cup-bowl" fill="url(#cup-metal)" />
        <use href="#cup-bowl" fill="url(#cup-glass)" />
        <rect x="149" y="42" width="162" height="15" rx="6" fill="url(#cup-metal)" />
        <rect x="206" y="163" width="48" height="10" rx="5" fill="url(#cup-metal)" />
        <rect x="177" y="199" width="106" height="11" rx="4" fill="url(#cup-metal)" />
        <path d="M175 210H285L294 240H166Z" fill="#142237" />
        <rect x="192" y="216" width="76" height="18" rx="3" fill="url(#cup-metal)" />
        <path d="M230 76L238 93L257 95L243 108L247 127L230 118L213 127L217 108L203 95L222 93Z" fill="white" />
      </g>
      <path d="M107 53V84M92 68H123M353 180L371 198M371 180L353 198" stroke="#152339" strokeWidth="4" />
      <path d="M371 46Q374 77 405 80Q374 83 371 114Q368 83 337 80Q368 77 371 46" fill="hsl(var(--accent-purple))" />
      <path d="M117 158Q120 188 150 191Q120 194 117 224Q114 194 84 191Q114 188 117 158" fill="hsl(var(--accent-coral))" />
    </svg>
  );
}

export function LeagueHero({ tier }: { tier?: SkillTier }) {
  return (
    <header className={d.hero}>
      <div>
        <div className={d.eyebrow}>League discovery</div>
        <h1>Find your<br />league<span>.</span></h1>
        <div className={d.meta}>
          {tier && <span><Trophy size={15} />{SKILL_TIER_CONFIG[tier].label}</span>}
          <Link href="/my-leagues">My leagues <ArrowUpRight size={16} /></Link>
        </div>
      </div>
      <Cup />
    </header>
  );
}

type Props = {
  league: League;
  atMaxLeagues: boolean;
  seasonEligibility: MySeasonEligibilityForRegistration | null;
  userSkillTier: SkillTier;
};

export function LeagueTicket({ league, atMaxLeagues, seasonEligibility, userSkillTier }: Props) {
  const tier = league.seasonTier?.tier ?? league.tiers[0] ?? "INTERMEDIATE";
  const { grandPrize, entryFee, entryFeeCoins } = getLeaguePricing(league);
  const { allowed } = canRegisterWithSeasonEligibility(league, seasonEligibility, userSkillTier);
  const available = league.spotsAvailable > 0;
  const join = allowed && available && !atMaxLeagues && league.status !== "CANCELLED";
  const status = league.status === "IN_PROGRESS" ? "Live"
    : league.status === "CANCELLED" ? "Cancelled"
    : league.status === "COMPLETED" ? "Finished"
    : league.status !== "REGISTRATION_OPEN" ? "Closed"
    : !available ? "Full" : `${league.spotsAvailable} ${league.spotsAvailable === 1 ? "spot" : "spots"} left`;
  const ratio = league.maxPlayers > 0 ? Math.min(1, Math.max(0, league.currentPlayerCount / league.maxPlayers)) : 0;
  const division = league.division.name;
  const initials = division.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  return (
    <article className={d.ticket}>
      <div className={d.identity}>
        <div className={d.crest} aria-hidden="true">{initials}</div>
        <div>
          <p>{SKILL_TIER_CONFIG[tier].label} · {division}</p>
          <h2>{league.name}</h2>
          <small>{[league.gameVersion, league.platform ? PLATFORM_LABELS[league.platform] : "Cross-play"].filter(Boolean).join(" · ")}</small>
        </div>
      </div>
      <dl className={d.money}>
        <div><dt>Grand prize</dt><dd>{grandPrize}</dd></div>
        <div><dt>Entry</dt><dd>{entryFee}</dd></div>
      </dl>
      <div className={d.capacity}>
        <div><span>{league.currentPlayerCount}/{league.maxPlayers} players</span><strong>{status}</strong></div>
        <div aria-hidden="true"><span style={{ width: `${ratio * 100}%` }} /></div>
      </div>
      <Link className={d.cta} data-join={join} href={getLeaguePath(league.id, league)}>
        {join ? (entryFeeCoins === 0 ? "Claim free spot" : "Join league") : "View league"}
        <span className="sr-only">: {league.name}</span>
        {join ? <ArrowUpRight size={17} /> : <ChevronRight size={17} />}
      </Link>
    </article>
  );
}
