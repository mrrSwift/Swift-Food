export const DEFAULT_BRAND = "#00754a";

export type BrandPreset = {
  name: string;
  value: string;
};

// Six accessible deep tones a restaurant can adopt as its main color.
// Gold (#cba258) is intentionally absent: DESIGN.md reserves it for status moments.
export const BRAND_PRESETS: BrandPreset[] = [
  { name: "House Green", value: "#00754a" },
  { name: "Cellar", value: "#1e3932" },
  { name: "Deep Teal", value: "#0b5c6b" },
  { name: "Terracotta", value: "#a63d1e" },
  { name: "Wine", value: "#7d1d2c" },
  { name: "Charcoal", value: "#3a3d3f" },
];

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value: string): boolean {
  return HEX.test(value.trim());
}

export function normalizeHex(value: string): string {
  const trimmed = value.trim();
  if (HEX.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return (
      "#" +
      trimmed
        .slice(1)
        .split("")
        .map(c => c + c)
        .join("")
    ).toLowerCase();
  }
  return DEFAULT_BRAND;
}

function channelToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const value = normalizeHex(hex);
  const r = parseInt(value.slice(1, 3), 16) / 255;
  const g = parseInt(value.slice(3, 5), 16) / 255;
  const b = parseInt(value.slice(5, 7), 16) / 255;
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

/** Picks the readable ink color that sits on top of a filled brand surface. */
export function onBrandColor(hex: string): "#10201a" | "#ffffff" {
  return relativeLuminance(hex) > 0.42 ? "#10201a" : "#ffffff";
}
