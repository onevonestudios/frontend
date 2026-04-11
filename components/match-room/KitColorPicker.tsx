"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KIT_COLOR_PRESETS, normalizeHexKey } from "./kit-color-presets";

interface KitColorPickerProps {
  kitDraft: string;
  onKitDraftChange: (value: string) => void;
  isLoading: boolean;
  onSaveCustom: () => void;
  onPickPreset: (hex: string) => void;
}

export function KitColorPicker({
  kitDraft,
  onKitDraftChange,
  isLoading,
  onSaveCustom,
  onPickPreset,
}: KitColorPickerProps) {
  return (
    <div className="space-y-2 pt-1">
      <Label htmlFor="kit-color" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Kit colour (optional)
      </Label>
      <p className="text-xs text-muted-foreground">
        Choose the closest match: solid colour, or{" "}
        <strong className="text-foreground">Mixed / stripes</strong> for two-tone kits (e.g. Barcelona). Hex codes are
        optional.
      </p>
      <div className="flex flex-wrap gap-2">
        {KIT_COLOR_PRESETS.map((p) => {
          const selected = normalizeHexKey(kitDraft || "") === normalizeHexKey(p.hex);
          return (
            <Button
              key={p.hex}
              type="button"
              size="sm"
              variant={selected ? "default" : "outline"}
              className="h-auto py-1.5 px-2.5 gap-2 font-normal"
              disabled={isLoading}
              onClick={() => onPickPreset(p.hex)}
            >
              <span
                className="size-4 shrink-0 rounded-sm border border-border/80 shadow-sm"
                style={p.swatch ? { background: p.swatch } : { backgroundColor: p.hex }}
                aria-hidden
              />
              <span className="flex flex-col items-start text-left leading-tight">
                <span className="text-xs font-bold">{p.label}</span>
                {p.hint ? <span className="text-[10px] text-muted-foreground font-normal">{p.hint}</span> : null}
              </span>
            </Button>
          );
        })}
      </div>
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground pt-1">Or custom hex</p>
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
        <Input
          id="kit-color"
          value={kitDraft}
          onChange={(e) => onKitDraftChange(e.target.value)}
          placeholder="#FFFFFF"
          className="font-mono sm:max-w-[200px]"
          maxLength={64}
          disabled={isLoading}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="font-bold"
          disabled={isLoading}
          onClick={() => onSaveCustom()}
        >
          Save custom
        </Button>
      </div>
    </div>
  );
}
