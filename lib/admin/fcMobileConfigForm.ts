import type { FcMobileConfig } from "@/lib/redux/features/fcMobile/fcMobileAdminApiSlice";

export const MAX_PRIZE_PLACES = 50;

/** Form state: prize tables as comma-separated coins, 1st place first ("5000, 3000, 2000"). */
export type FcMobileConfigForm = {
  dayPassCoins: string;
  dailyPrizeCoins: string;
  monthlyPrizeCoins: string;
  monthlyMinPassDays: string;
  closeGraceHours: string;
};

export type FcMobileConfigPatch = Omit<FcMobileConfig, "updatedAt">;

export function configToForm(config: FcMobileConfig): FcMobileConfigForm {
  return {
    dayPassCoins: String(config.dayPassCoins),
    dailyPrizeCoins: config.dailyPrizeCoins.join(", "),
    monthlyPrizeCoins: config.monthlyPrizeCoins.join(", "),
    monthlyMinPassDays: String(config.monthlyMinPassDays),
    closeGraceHours: String(config.closeGraceHours),
  };
}

function parseWholeNumber(raw: string, label: string, min: number, max: number): number {
  const value = Number(raw.trim().replace(/,/g, ""));
  if (raw.trim() === "" || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${label} must be a whole number from ${min} to ${max.toLocaleString("en-NG")}`);
  }
  return value;
}

/** "5000, 3000, 2000" → [5000, 3000, 2000]. Amounts may not increase for lower places. */
export function parsePrizeTable(raw: string, label: string): number[] {
  const parts = raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0 || parts.length > MAX_PRIZE_PLACES) {
    throw new Error(`${label} needs between 1 and ${MAX_PRIZE_PLACES} places`);
  }
  const coins = parts.map((p, i) => parseWholeNumber(p, `${label}: place ${i + 1}`, 0, 100_000_000));
  const rising = coins.findIndex((c, i) => i > 0 && c > coins[i - 1]);
  if (rising > 0) {
    throw new Error(`${label}: place ${rising + 1} cannot pay more than place ${rising}`);
  }
  return coins;
}

export function prizeTableTotal(coins: number[]): number {
  return coins.reduce((sum, c) => sum + c, 0);
}

/** Validates the form and converts it to the API shape. Throws with a readable message. */
export function formToConfigPatch(form: FcMobileConfigForm): FcMobileConfigPatch {
  return {
    dayPassCoins: parseWholeNumber(form.dayPassCoins, "Day pass price", 1, 1_000_000),
    dailyPrizeCoins: parsePrizeTable(form.dailyPrizeCoins, "Daily prizes"),
    monthlyPrizeCoins: parsePrizeTable(form.monthlyPrizeCoins, "Monthly prizes"),
    monthlyMinPassDays: parseWholeNumber(form.monthlyMinPassDays, "Monthly pass days", 1, 31),
    closeGraceHours: parseWholeNumber(form.closeGraceHours, "Close grace hours", 0, 168),
  };
}
