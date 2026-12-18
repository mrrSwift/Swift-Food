import { useEffect, useId, useState } from "react";
import { Check, Pipette } from "lucide-react";
import {
  BRAND_PRESETS,
  DEFAULT_BRAND,
  isHexColor,
  normalizeHex,
  onBrandColor,
} from "@/lib/color";
import { cn } from "@/lib/utils";

/**
 * Brand color control: preset swatches plus a custom picker + hex field.
 * Used by the restaurant owner panel and the admin panel.
 */
export function BrandColorPicker({
  value,
  onChange,
  label = "Main color",
  helper,
}: {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  helper?: string;
}) {
  const inputId = useId();
  const current = normalizeHex(value);
  const [draft, setDraft] = useState(current);

  useEffect(() => {
    setDraft(current);
  }, [current]);

  const commitDraft = (raw: string) => {
    setDraft(raw);
    if (isHexColor(raw)) onChange(normalizeHex(raw));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{label}</p>
          {helper && (
            <p className="mt-0.5 text-sm text-muted-foreground">{helper}</p>
          )}
        </div>
        <span className="rounded-full border border-border px-3 py-1 font-mono text-xs uppercase tracking-wide text-muted-foreground">
          {current}
        </span>
      </div>

      <div
        className="flex flex-wrap gap-2.5"
        role="group"
        aria-label="Preset brand colors"
      >
        {BRAND_PRESETS.map(preset => {
          const selected = current === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              title={preset.name}
              aria-label={preset.name}
              aria-pressed={selected}
              onClick={() => onChange(preset.value)}
              style={{ backgroundColor: preset.value }}
              className={cn(
                "press grid size-9 place-items-center rounded-full border border-black/10",
                selected &&
                  "ring-2 ring-offset-2 ring-offset-card ring-[color:var(--foreground)]"
              )}
            >
              {selected && (
                <Check
                  className="size-4"
                  style={{ color: onBrandColor(preset.value) }}
                  strokeWidth={3}
                />
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onChange(DEFAULT_BRAND)}
          className="press inline-flex h-9 items-center rounded-full border border-border px-3.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent"
        >
          Reset
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={inputId}
          className="relative grid size-10 place-items-center overflow-hidden rounded-full border border-border"
          style={{ backgroundColor: current }}
          title="Pick a custom color"
        >
          <Pipette
            className="pointer-events-none size-4"
            style={{ color: onBrandColor(current) }}
          />
          <input
            id={inputId}
            type="color"
            value={current}
            onChange={event => onChange(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            aria-label="Custom brand color picker"
          />
        </label>
        <div className="flex items-center rounded-full border border-input bg-card pl-4 focus-within:border-[color:var(--brand)] focus-within:ring-[3px] focus-within:ring-[color:var(--brand-soft)]">
          <span className="text-sm text-muted-foreground">#</span>
          <input
            type="text"
            inputMode="text"
            spellCheck={false}
            value={draft.replace(/^#/, "")}
            onChange={event => commitDraft("#" + event.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6))}
            aria-label="Brand hex color"
            className="h-10 w-24 bg-transparent px-1.5 font-mono text-sm uppercase tracking-wide text-foreground outline-none"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          or enter a hex code
        </span>
      </div>
    </div>
  );
}
