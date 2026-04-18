"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { KIT_COLOR_PRESETS, normalizeHexKey } from "./kit-color-presets";

interface KitColorPickerProps {
  kitDraft: string;
  isLoading: boolean;
  onPickPreset: (hex: string) => void;
}

export function KitColorPicker({
  kitDraft,
  isLoading,
  onPickPreset,
}: KitColorPickerProps) {
  return (
    <div className="space-y-2 pt-1">
      <div>
        <Label className="text-[11px] font-bold uppercase tracking-wider text-foreground">
          Kit colour (optional)
        </Label>
        <p className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
          Choose the closest match for your team's kit.
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {KIT_COLOR_PRESETS.map((p) => {
          const selected = normalizeHexKey(kitDraft || "") === normalizeHexKey(p.hex);
          return (
            <Button
              key={p.hex}
              type="button"
              size="sm"
              variant={selected ? "default" : "outline"}
              className={`h-auto py-1 px-2 gap-1.5 font-normal rounded-lg transition-all ${
                selected
                  ? "shadow-md bg-primary text-primary-foreground border-transparent"
                  : "bg-background/40 backdrop-blur-sm border-border/40 hover:bg-background/60"
              }`}
              disabled={isLoading}
              onClick={() => onPickPreset(p.hex)}
            >
              <span
                className="size-3.5 shrink-0 rounded-sm shadow-sm"
                style={p.swatch ? { background: p.swatch } : { backgroundColor: p.hex }}
                aria-hidden
              />
              <span className="flex flex-col items-start text-left leading-none">
                <span className="text-[11px] font-semibold">{p.label}</span>
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
