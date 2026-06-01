/**
 * Pure logic for the dashboard "current match" prompt.
 *
 * The prompt is intentionally aggressive — players asked us to make sure they
 * never miss the room opening — but it must never re-appear after the user has
 * dismissed it for the *same* lifecycle phase ("opening soon", "open", "live").
 * Bumping the phase is enough to surface it again, so a player who clicks
 * "remind me later" at T-10 still gets a fresh nudge once the match goes live.
 */

/** Backend constant — see `backend/src/common/constants/match-room.constants.ts`. */
export const MATCH_ROOM_JOIN_WINDOW_MINUTES = 10;

export type CurrentMatchPhase = "opening_soon" | "open" | "live";

export interface CurrentMatchInput {
  /** Stable match id. Used to scope dismissal storage. */
  matchId: string;
  /**
   * ISO string or epoch ms — whichever is convenient at the call site.
   * Optional for live fixtures where some payloads omit scheduled date.
   */
  scheduledDate?: string | number | Date | null;
  /** True when the backend has flipped the room/match to ROOM_ACTIVE/IN_PROGRESS. */
  isLive?: boolean;
  /** `Date.now()`-style timestamp. Injected so tests are deterministic. */
  now?: number;
}

export interface CurrentMatchPromptState {
  /** When set, the dashboard should render the prompt. */
  visible: boolean;
  /** Lifecycle phase that triggered the prompt — drives copy + storage key. */
  phase: CurrentMatchPhase | null;
  /** Storage key the caller should use to remember the dismissal. */
  dismissalKey: string | null;
  /** Whole-minute countdown to kickoff. Null once we're past kickoff. */
  minutesUntilKickoff: number | null;
}

/**
 * Decide whether the prompt should be shown for the next/current match.
 *
 * Intentionally exported as a pure function so the (untested) React component
 * stays a thin shell and the trigger logic gets covered by backend-style tests
 * once a frontend runner exists.
 */
export function computeCurrentMatchPromptState(
  match: CurrentMatchInput | null | undefined,
  dismissedKeys: ReadonlySet<string>,
): CurrentMatchPromptState {
  if (!match) {
    return { visible: false, phase: null, dismissalKey: null, minutesUntilKickoff: null };
  }

  if (match.isLive) {
    // Product requirement: when a match is live, the popup must always show.
    // We intentionally ignore dismissal storage for this phase.
    return {
      visible: true,
      phase: "live",
      dismissalKey: `${match.matchId}:live`,
      minutesUntilKickoff: null,
    };
  }

  const now = match.now ?? Date.now();
  const scheduled = match.scheduledDate != null
    ? new Date(match.scheduledDate).getTime()
    : Number.NaN;
  if (Number.isNaN(scheduled)) {
    return { visible: false, phase: null, dismissalKey: null, minutesUntilKickoff: null };
  }

  const diffMs = scheduled - now;
  const minutesUntilKickoff = diffMs > 0 ? Math.ceil(diffMs / 60_000) : 0;

  let phase: CurrentMatchPhase | null = null;
  if (diffMs <= 0) {
    // Past kickoff but room may not be flagged live yet — still nudge them in.
    phase = "open";
  } else if (minutesUntilKickoff <= MATCH_ROOM_JOIN_WINDOW_MINUTES) {
    phase = "open";
  } else if (minutesUntilKickoff <= MATCH_ROOM_JOIN_WINDOW_MINUTES + 5) {
    // T-15 to T-10: a soft "opening soon" heads-up so players can leave
    // whatever they're doing before the room is even spun up.
    phase = "opening_soon";
  }

  if (!phase) {
    return { visible: false, phase: null, dismissalKey: null, minutesUntilKickoff: null };
  }

  const dismissalKey = `${match.matchId}:${phase}`;
  return {
    visible: !dismissedKeys.has(dismissalKey),
    phase,
    dismissalKey,
    minutesUntilKickoff,
  };
}

/** Storage key used by the React component to persist per-session dismissals. */
export const CURRENT_MATCH_PROMPT_STORAGE_KEY = "currentMatchPrompt.dismissals.v1";

/** Read dismissed keys from sessionStorage; safe on SSR (returns empty set). */
export function readDismissals(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.sessionStorage.getItem(CURRENT_MATCH_PROMPT_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

export function writeDismissals(dismissals: ReadonlySet<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      CURRENT_MATCH_PROMPT_STORAGE_KEY,
      JSON.stringify(Array.from(dismissals)),
    );
  } catch {
    // sessionStorage can throw in private mode — failing closed (prompt re-shows)
    // is better than a hard error.
  }
}
