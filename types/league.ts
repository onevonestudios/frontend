/**
 * Skill tier levels for competitive play
 */
export type SkillTier = 'ELITE' | 'ADVANCED' | 'INTERMEDIATE' | 'BEGINNER';

/**
 * Game version code (e.g. FC25, FC26). Managed via admin game versions.
 */
export type GameVersion = string;

/**
 * Gaming platform
 */
export type Platform = 'PC' | 'PS5' | 'XBOX';

/**
 * League status in lifecycle
 */
export type LeagueStatus =
    | 'DRAFT'
    | 'REGISTRATION_OPEN'
    | 'REGISTRATION_CLOSED'
    | 'IN_PROGRESS'
    | 'COMPLETED'
    | 'CANCELLED';

/**
 * Season status
 */
export type SeasonStatus = 'UPCOMING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

/**
 * Registration status for league participants
 */
export type RegistrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';

/**
 * Division entity - leagues are grouped by division
 */
export interface Division {
    id: string;
    name: string;
    description: string | null;
    order: number;
    createdAt: string;
    updatedAt: string;
}

/**
 * Season entity - time-bounded period within a league
 */
export interface Season {
    id: string;
    leagueId: string;
    name: string;
    startDate: string;
    endDate: string;
    status: SeasonStatus;
    createdAt: string;
    updatedAt: string;
}

/** Payment status for a league registration */
export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";

export interface RegistrationPayment {
    id: string;
    amountCents: number;
    currency: string;
    status: PaymentStatus;
    paidAt: string | null;
}

/**
 * League registration summary (for list views)
 */
export interface LeagueRegistrationSummary {
    id: string;
    userId: string;
    status: RegistrationStatus;
    payment?: RegistrationPayment | null;
}

/**
 * League entity from the API
 */
/** Top-level season id when league is tied to Season / SeasonTier flow */
export type TierTypeCode = 'PREMIER' | 'CONFERENCE' | 'REGIONAL' | 'ACADEMY';

export interface League {
    id: string;
    name: string;
    divisionId: string;
    division: Division;
    tiers: SkillTier[];
    /** Denormalized parent season (matches backend `League.seasonId`). */
    seasonId?: string | null;
    gameVersion: GameVersion;
    tierType?: string | null;
    /** When true, registration must include a matching promotional card (and fee may be offset by voucher). */
    requiresPromotionalCard?: boolean;
    platform: Platform | null;
    seasonStartDate: string;
    seasonEndDate: string;
    registrationStartDate: string | null;
    registrationEndDate: string | null;
    status: LeagueStatus;
    maxPlayers: number;
    description: string | null;
    entryFeeCentsAtCreation?: number | null;
    createdAt: string;
    updatedAt: string;
    // Computed fields from backend
    currentPlayerCount: number;
    pendingApprovalCount?: number;
    spotsAvailable: number;
    // Relations
    registrations: LeagueRegistrationSummary[];
    /** Per-league seasons (legacy). Use leagueSeasons when present. */
    seasons?: Season[];
    leagueSeasons?: Season[];
    /** Top-level season tier (when league belongs to a season), includes pricing. */
    seasonTier?: {
        id: string;
        tier: SkillTier;
        entryFeeCents: number;
        grandPrizeCents: number;
        currency: string;
        season?: { id: string; name: string };
    };
}

/**
 * Build a URL slug for a league for SEO: e.g. "2026-q2-conference-fc26".
 * Uses season name (e.g. 2026 Q2), division/tier (e.g. Conference), and game version (e.g. FC26).
 */
export function buildLeagueSlug(league: {
    seasonTier?: { season?: { name: string } } | null;
    division?: { name: string } | null;
    gameVersion?: string | null;
    tierType?: string | null;
    season?: { name: string } | null;
}): string {
    const seasonName = league.seasonTier?.season?.name ?? league.season?.name ?? "";
    const tierPart = league.division?.name ?? league.tierType ?? "";
    const gamePart = league.gameVersion ?? "";
    const parts = [seasonName, tierPart, gamePart].filter(Boolean).join(" ");
    const slug = parts
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
    return slug || "league";
}

/**
 * Full path for a league page with SEO slug: /league/[id]/[slug]
 */
export function getLeaguePath(
    id: string,
    league: Parameters<typeof buildLeagueSlug>[0]
): string {
    const slug = buildLeagueSlug(league);
    return `/league/${id}/${slug}`;
}

/**
 * Full path for the public scores league hub: /scores/league/[id]/[slug]
 */
export function getLeagueHubPath(
    id: string,
    league: Parameters<typeof buildLeagueSlug>[0]
): string {
    const slug = buildLeagueSlug(league);
    return `/scores/league/${id}/${slug}`;
}

/** Fallback pricing when league has no seasonTier (legacy leagues). */
export const TIER_PRICING_FALLBACK: Record<SkillTier, { entryFee: string; grandPrize: string }> = {
    ELITE: { entryFee: "$120", grandPrize: "$2,500" },
    ADVANCED: { entryFee: "$60", grandPrize: "$1,200" },
    INTERMEDIATE: { entryFee: "$25", grandPrize: "$500" },
    BEGINNER: { entryFee: "FREE", grandPrize: "$150" },
};

function formatCentsToDisplay(cents: number, currency: string, isEntryFee: boolean): string {
    if (isEntryFee && cents === 0) {
        return "FREE";
    }
    const symbol = currency === "USD" ? "$" : currency + " ";
    return symbol + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

/**
 * Get display pricing for a league. Uses seasonTier when present, otherwise fallback by primary tier.
 */
export function getLeaguePricing(league: League): { entryFee: string; grandPrize: string; entryFeeCents: number } {
    const primaryTier = league.tiers?.[0] ?? league.seasonTier?.tier ?? "INTERMEDIATE";
    const st = league.seasonTier;
    const entryFeeCents = league.entryFeeCentsAtCreation ?? st?.entryFeeCents ?? 0;
    const currency = st?.currency ?? "USD";
    if (st && typeof st.entryFeeCents === "number" && typeof st.grandPrizeCents === "number") {
        return {
            entryFee: formatCentsToDisplay(entryFeeCents, currency, true),
            grandPrize: formatCentsToDisplay(st.grandPrizeCents, currency, false),
            entryFeeCents,
        };
    }
    return {
        entryFee: formatCentsToDisplay(entryFeeCents, currency, true),
        grandPrize: TIER_PRICING_FALLBACK[primaryTier].grandPrize,
        entryFeeCents,
    };
}

function startOfDay(d: Date): Date {
    const out = new Date(d);
    out.setUTCHours(0, 0, 0, 0);
    return out;
}

function endOfDay(d: Date): Date {
    const out = new Date(d);
    out.setUTCHours(23, 59, 59, 999);
    return out;
}

/**
 * Whether a user can join a league based on registration period and season start.
 * When registrationStartDate/registrationEndDate exist, they define the window (start of day for start, end of day for end).
 * When neither or only one exists, only REGISTRATION_OPEN status is required for the date side.
 */
/** Client copy of GET /promotion-relegation/eligibility payload (subset). */
export interface MySeasonEligibilityForRegistration {
    seasonId: string;
    seasonName: string;
    restricted: boolean;
    skillTier?: SkillTier;
    allowedTierTypes?: string[];
    label: string;
    summary: string;
}

export function getLeagueRegistrationSeasonId(league: League): string | null {
    return league.seasonTier?.season?.id ?? league.seasonId ?? null;
}

/** Matches backend `DIVISION_ORDER_TO_TIER_TYPE` (promotional-cards.utils). */
const DIVISION_ORDER_TO_TIER_TYPE: Record<number, TierTypeCode> = {
    1: 'PREMIER',
    2: 'CONFERENCE',
    3: 'REGIONAL',
    4: 'ACADEMY',
};

function tierTypeFromDivisionOrder(order: number | null | undefined): TierTypeCode | null {
    if (order == null || !Number.isFinite(order)) return null;
    return DIVISION_ORDER_TO_TIER_TYPE[order] ?? null;
}

/** Word-boundary match on division or league name (legacy data); mirrors backend `inferTierTypeFromLooseText`. */
function inferTierTypeFromLooseText(text: string | null | undefined): TierTypeCode | null {
    if (!text?.trim()) return null;
    const t = text.toLowerCase();
    if (/\bpremier\b/.test(t)) return 'PREMIER';
    if (/\bconference\b/.test(t)) return 'CONFERENCE';
    if (/\bregional\b/.test(t)) return 'REGIONAL';
    if (/\bacademy\b/.test(t)) return 'ACADEMY';
    return null;
}

/**
 * Ladder tier type for registration UI — must stay aligned with backend `resolveLeagueTierType`
 * (used in register + season eligibility checks).
 */
export function tierTypeFromLeague(league: League): TierTypeCode | null {
    const t = league.tierType;
    if (t === 'PREMIER' || t === 'CONFERENCE' || t === 'REGIONAL' || t === 'ACADEMY') {
        return t;
    }
    const divisionName = league.division?.name;
    const exactMap: Record<string, TierTypeCode> = {
        Premier: 'PREMIER',
        Conference: 'CONFERENCE',
        Regional: 'REGIONAL',
        Academy: 'ACADEMY',
    };
    const trimmed = divisionName?.trim();
    if (trimmed && exactMap[trimmed]) {
        return exactMap[trimmed];
    }
    const fromOrder = tierTypeFromDivisionOrder(league.division?.order);
    if (fromOrder) return fromOrder;
    const fromDiv = inferTierTypeFromLooseText(divisionName);
    if (fromDiv) return fromDiv;
    return inferTierTypeFromLooseText(league.name);
}

/**
 * Combines registration window checks with season ladder eligibility (when API returned data for the same season).
 */
export function canRegisterWithSeasonEligibility(
    league: League,
    eligibility: MySeasonEligibilityForRegistration | null | undefined,
    userSkillTier: SkillTier | undefined | null,
): { allowed: boolean; reason?: string } {
    
    const join = canJoinLeague(league);
    console.log("join", join);
    if (!join.allowed) {
        return join;
    }

    const leagueSeasonId = getLeagueRegistrationSeasonId(league);
    const leagueTiers: SkillTier[] = league.seasonTier?.tier
        ? [league.seasonTier.tier]
        : Array.isArray(league.tiers) && league.tiers.length > 0
            ? league.tiers
            : [];

    const skillMismatch = () => {
        if (userSkillTier && leagueTiers.length > 0 && !leagueTiers.includes(userSkillTier)) {
            return { allowed: false as const, reason: 'Skill tier does not match this league' };
        }
        return { allowed: true as const };
    };

    if (!leagueSeasonId || !eligibility) {
        return skillMismatch();
    }

    if (eligibility.seasonId !== leagueSeasonId) {
        return skillMismatch();
    }

    if (!eligibility.restricted) {
        return skillMismatch();
    }

    const eff = eligibility.skillTier;
    if (!eff || leagueTiers.length === 0 || !leagueTiers.includes(eff)) {
        return {
            allowed: false,
            reason: `Your ladder eligibility for this season is: ${eligibility.label}.`,
        };
    }

    const lt = tierTypeFromLeague(league);
    const allowed = eligibility.allowedTierTypes ?? [];
    if (!lt || !allowed.includes(lt)) {
        return {
            allowed: false,
            reason: `Your ladder eligibility for this season is: ${eligibility.label}.`,
        };
    }

    return { allowed: true };
}

export function canJoinLeague(league: League): { allowed: boolean; reason?: string } {
    if (league.status === "CANCELLED") {
        return { allowed: false, reason: "League cancelled" };
    }
    const now = new Date();
    const seasonStart = new Date(league.seasonStartDate);
    if (now > seasonStart) {
        return { allowed: false, reason: "Registration closed (season started)" };
    }
    if (league.status !== "REGISTRATION_OPEN") {
        if (league.registrationStartDate && now < startOfDay(new Date(league.registrationStartDate))) {
            return { allowed: false, reason: "Registration not open yet" };
        }
        return { allowed: false, reason: "Registration closed" };
    }
    if (league.registrationStartDate && now < startOfDay(new Date(league.registrationStartDate))) {
        return { allowed: false, reason: "Registration not open yet" };
    }
    if (league.registrationEndDate && now > endOfDay(new Date(league.registrationEndDate))) {
        return { allowed: false, reason: "Registration period ended" };
    }
    if (league.spotsAvailable <= 0) {
        return { allowed: false, reason: "League full" };
    }
    return { allowed: true };
}

/**
 * Upcoming match with opponent (from my leagues / schedule)
 */
export interface MyLeagueUpcomingMatch {
    id: string;
    scheduledDate: string;
    status: string;
    opponent: { id: string; profile: { displayName?: string } | null } | null;
    matchRoom?: {
        roomCode: string;
        status: string;
        expiresAt: string;
        proofDeadline: string | null;
        matchStartedAt?: string | null;
        matchEndedAt?: string | null;
        userProofSubmitted?: boolean;
        reviewDecision?: string | null;
    } | null;
}

/**
 * My league entry with live and upcoming matches (GET /leagues/me)
 */
/** League summary on GET /leagues/me */
export type MyLeagueSummaryLeague = {
    id: string;
    name: string;
    gameVersion: GameVersion;
    division: Division;
    status: LeagueStatus;
    /** Legacy multi-tier; when seasonTier is set, prefer seasonTier.tier */
    tiers?: SkillTier[];
    seasonTier?: { tier: SkillTier } | null;
    /** Backend league tier type; used when `tiers` is empty (maps to skill tier for display) */
    tierType?: string | null;
    season?: { id: string; name: string; startDate: string } | null;
};

export interface MyLeagueWithUpcoming {
    league: MyLeagueSummaryLeague;
    registrationId?: string;
    registrationStatus: RegistrationStatus;
    payment?: RegistrationPayment | null;
    liveMatches: MyLeagueUpcomingMatch[];
    upcomingMatches: MyLeagueUpcomingMatch[];
}

/**
 * Active registrations in the same season scope as {@link getLeagueRegistrationSeasonId} (matches POST /leagues/:id/register).
 * Legacy leagues without a top-level season only count rows whose `league.season` is also null.
 */
export function activeLeagueRegistrationsInSeasonScope(
    myLeagues: MyLeagueWithUpcoming[],
    targetRegistrationSeasonId: string | null,
): number {
    return myLeagues.filter((m) => {
        const status = m.league?.status;
        if (status == null || status === "COMPLETED" || status === "CANCELLED") {
            return false;
        }
        const rowSeasonId = m.league.season?.id ?? null;
        if (targetRegistrationSeasonId == null) {
            return rowSeasonId == null;
        }
        return rowSeasonId === targetRegistrationSeasonId;
    }).length;
}

/** True when the user already has an active registration for this season scope (max one per season on the server). */
export function atMaxLeaguesForRegistrationTarget(
    myLeagues: MyLeagueWithUpcoming[],
    targetLeague: League,
): boolean {
    const sid = getLeagueRegistrationSeasonId(targetLeague);
    return activeLeagueRegistrationsInSeasonScope(myLeagues, sid) >= 1;
}

/**
 * Query params for fetching leagues
 */
export interface GetLeaguesParams {
    tier?: SkillTier;
    platform?: Platform;
    gameVersion?: GameVersion;
    status?: LeagueStatus;
    seasonId?: string;
    allSeasons?: boolean;
    page?: number;
    limit?: number;
    /** When true, each page replaces the list (for admin pagination); when false, pages merge for infinite scroll */
    replaceCache?: boolean;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
}

/**
 * Paginated leagues response
 */
export interface PaginatedLeaguesResponse {
    data: League[];
    meta: PaginationMeta;
}

/**
 * UI mapping for skill tiers
 */
export const SKILL_TIER_SORT_RANK: Record<SkillTier, number> = {
    ELITE: 0,
    ADVANCED: 1,
    INTERMEDIATE: 2,
    BEGINNER: 3,
};

export const SKILL_TIER_CONFIG: Record<SkillTier, {
    label: string;
    color: string;
    bgColor: string;
    titleColor: string;
    labelColor: string;
}> = {
    ELITE: {
        label: 'Elite Tier',
        color: 'purple',
        bgColor: 'bg-purple-50',
        titleColor: 'text-purple-400/30',
        labelColor: 'text-purple-600',
    },
    ADVANCED: {
        label: 'Advanced Tier',
        color: 'blue',
        bgColor: 'bg-blue-50',
        titleColor: 'text-blue-400/30',
        labelColor: 'text-blue-600',
    },
    INTERMEDIATE: {
        label: 'Intermediate Tier',
        color: 'orange',
        bgColor: 'bg-orange-50',
        titleColor: 'text-orange-400/30',
        labelColor: 'text-orange-600',
    },
    BEGINNER: {
        label: 'Beginner Tier',
        color: 'emerald',
        bgColor: 'bg-emerald-50',
        titleColor: 'text-emerald-500/30',
        labelColor: 'text-emerald-600',
    },
};

/**
 * Platform display names
 */
export const PLATFORM_LABELS: Record<Platform, string> = {
    PC: 'PC',
    PS5: 'PlayStation 5',
    XBOX: 'Xbox Series X|S',
};

/**
 * League status display labels
 */
export const LEAGUE_STATUS_LABELS: Record<LeagueStatus, string> = {
    DRAFT: 'Draft',
    REGISTRATION_OPEN: 'Registration Open',
    REGISTRATION_CLOSED: 'Registration Closed',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
};

/** Maps API tierType when DB `tiers` / seasonTier are empty */
const API_TIER_TYPE_TO_SKILL: Partial<Record<string, SkillTier>> = {
    PREMIER: "ELITE",
    CONFERENCE: "ADVANCED",
    REGIONAL: "INTERMEDIATE",
    ACADEMY: "BEGINNER",
    LEAGUE: "ELITE",
};

function collectEffectiveSkillTiersForMyLeague(
    league: Pick<MyLeagueSummaryLeague, "tiers" | "seasonTier" | "tierType">,
): SkillTier[] {
    if (league.seasonTier?.tier != null) {
        return [league.seasonTier.tier];
    }
    if (league.tiers?.length) {
        return [...league.tiers];
    }
    if (league.tierType) {
        const mapped = API_TIER_TYPE_TO_SKILL[league.tierType];
        if (mapped) {
            return [mapped];
        }
    }
    return [];
}

/** Highest skill tier for hub-style badge (same labels as league page). */
export function getMyLeaguePrimarySkillTier(
    league: Pick<MyLeagueSummaryLeague, "tiers" | "seasonTier" | "tierType">,
): SkillTier | null {
    const raw = collectEffectiveSkillTiersForMyLeague(league);
    if (!raw.length) {
        return null;
    }
    return raw.reduce((best, t) => (SKILL_TIER_SORT_RANK[t] < SKILL_TIER_SORT_RANK[best] ? t : best));
}

/** Elite (0) first … Beginner (3); unknown / missing last */
export function getMyLeagueTierSortRank(
    league: Pick<MyLeagueSummaryLeague, "tiers" | "seasonTier" | "tierType">,
): number {
    const raw = collectEffectiveSkillTiersForMyLeague(league);
    if (!raw.length) {
        return 99;
    }
    return Math.min(...raw.map((t) => SKILL_TIER_SORT_RANK[t]));
}

/** e.g. "Elite · Advanced" for subtitle; null if no tier data */
export function formatMyLeagueTierSegment(
    league: Pick<MyLeagueSummaryLeague, "tiers" | "seasonTier" | "tierType">,
): string | null {
    const raw = collectEffectiveSkillTiersForMyLeague(league);
    if (!raw.length) {
        return null;
    }
    const unique = [...new Set(raw)].sort((a, b) => SKILL_TIER_SORT_RANK[a] - SKILL_TIER_SORT_RANK[b]);
    return unique
        .map((t) => SKILL_TIER_CONFIG[t].label.replace(/\s*Tier\s*$/i, "").trim())
        .join(" · ");
}
