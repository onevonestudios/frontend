"use client";

export type ScoresTheme = "dark" | "light";

export function getScoresTheme(value: string | null | undefined): ScoresTheme {
    return value === "dark" ? "dark" : "light";
}
