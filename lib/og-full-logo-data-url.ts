import { readFile } from "node:fs/promises";
import path from "node:path";

/** Base64 data URL for the full wordmark SVG in `public/` (better for link previews than a tiny favicon or cropped hero). */
export async function getFullLogoSvgDataUrl(): Promise<string> {
  const svgPath = path.join(process.cwd(), "public", "onevone-studios-logo.svg");
  const buf = await readFile(svgPath);
  return `data:image/svg+xml;base64,${buf.toString("base64")}`;
}
