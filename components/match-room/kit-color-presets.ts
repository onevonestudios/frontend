import type { CSSProperties } from "react";

export type KitColorPreset = {
  label: string;
  hint: string;
  /** Stored on the room / sent to API. */
  hex: string;
  /** Optional CSS `background` for striped or two-tone kits in the UI. */
  swatch?: string;
};

/** Shown as quick picks; values stored as hex for the API. */
export const KIT_COLOR_PRESETS: readonly KitColorPreset[] = [
  { label: "White", hint: "light", hex: "#FFFFFF" },
  { label: "Light gray", hint: "", hex: "#D3D3D3" },
  { label: "Yellow", hint: "", hex: "#F9A825" },
  { label: "Orange", hint: "", hex: "#EF6C00" },
  { label: "Red", hint: "", hex: "#D32F2F" },
  { label: "Green", hint: "", hex: "#2E7D32" },
  { label: "Blue", hint: "", hex: "#1565C0" },
  {
    label: "Mixed / stripes",
    hint: "e.g. Barcelona",
    // Anchor hex for reviews; UI shows blaugrana-style stripes.
    hex: "#36578C",
    swatch: "linear-gradient(135deg, #004D98 50%, #A50044 50%)",
  },
  { label: "Navy", hint: "dark blue", hex: "#0D47A1" },
  { label: "Purple", hint: "", hex: "#6A1B9A" },
  { label: "Dark gray", hint: "", hex: "#424242" },
  { label: "Black", hint: "dark", hex: "#1A1A1A" },
];

export function normalizeHexKey(h: string): string {
  return h.trim().toUpperCase();
}

/** Only allow hex for inline background (avoids odd CSS values). */
export function hexForSwatch(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  const t = value.trim();
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(t) ? t : null;
}

export function presetLabelForHex(hex: string | null | undefined): string | null {
  if (!hex?.trim()) return null;
  const key = normalizeHexKey(hex);
  const hit = KIT_COLOR_PRESETS.find((p) => normalizeHexKey(p.hex) === key);
  if (!hit) return null;
  return hit.hint ? `${hit.label} (${hit.hint})` : hit.label;
}

/** Preset label only, or trimmed hex; "—" if unset. For compact lines like `Away (Navy)`. */
export function shortKitName(hex: string | null | undefined): string {
  if (!hex?.trim()) return "—";
  const key = normalizeHexKey(hex);
  const hit = KIT_COLOR_PRESETS.find((p) => normalizeHexKey(p.hex) === key);
  if (hit) return hit.label;
  return hex.trim();
}

/** Swatch for preset (gradient) or any valid hex; null if not displayable. */
export function kitSwatchStyle(hex: string | null | undefined): CSSProperties | null {
  if (!hex?.trim()) return null;
  const key = normalizeHexKey(hex);
  const hit = KIT_COLOR_PRESETS.find((p) => normalizeHexKey(p.hex) === key);
  if (hit?.swatch) return { background: hit.swatch };
  const solid = hexForSwatch(hex);
  if (solid) return { backgroundColor: solid };
  return null;
}
