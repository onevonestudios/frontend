"use client";

export type ScoresTheme = "dark" | "light";

/** Scores UI is light-only; URL `theme` is ignored. */
export function getScoresTheme(_value: string | null | undefined): ScoresTheme {
    return "light";
}
