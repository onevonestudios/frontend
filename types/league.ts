/**
 * Skill tier levels for competitive play
 */
export type SkillTier = 'ELITE' | 'ADVANCED' | 'INTERMEDIATE' | 'BEGINNER';

/**
 * Game version/edition
 */
export type GameVersion = 'FC25' | 'FC26';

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

/**
 * League registration summary (for list views)
 */
export interface LeagueRegistrationSummary {
    id: string;
    userId: string;
    status: RegistrationStatus;
}

/**
 * League entity from the API
 */
export interface League {
    id: string;
    name: string;
    divisionId: string;
    division: Division;
    tiers: SkillTier[];
    gameVersion: GameVersion;
    platform: Platform | null;
    seasonStartDate: string;
    seasonEndDate: string;
    status: LeagueStatus;
    maxPlayers: number;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    // Computed fields from backend
    currentPlayerCount: number;
    spotsAvailable: number;
    // Relations
    registrations: LeagueRegistrationSummary[];
    seasons: Season[];
}

/**
 * Query params for fetching leagues
 */
export interface GetLeaguesParams {
    tier?: SkillTier;
    platform?: Platform;
    gameVersion?: GameVersion;
    status?: LeagueStatus;
    page?: number;
    limit?: number;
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
