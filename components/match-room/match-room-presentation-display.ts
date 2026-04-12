import { shortKitName } from "./kit-color-presets";

export function sideAndKitLine(
  side: "HOME" | "AWAY" | null | undefined,
  kitHex: string | null | undefined,
): string {
  const color = shortKitName(kitHex);
  if (side === "HOME") return `Home (${color})`;
  if (side === "AWAY") return `Away (${color})`;
  return "Side not set";
}
