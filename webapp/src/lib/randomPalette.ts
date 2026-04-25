import { formatHsl } from "./colors";
import { MonthIdx } from "./types";

// Pick a base hue, then derive analogous soft pastels for the months in range.
// Saturation 40-60, Lightness 82-92 — keeps the "soft" look.
export function randomSoftPalette(
  current: Record<number, string>,
  locks: Record<number, boolean>,
  monthsInRange: MonthIdx[]
): Record<number, string> {
  const baseHue = Math.floor(Math.random() * 360);
  const next = { ...current };
  monthsInRange.forEach((m, i) => {
    if (locks[m]) return;
    const hue = (baseHue + (i - Math.floor(monthsInRange.length / 2)) * 14 + 360) % 360;
    const sat = 42 + Math.random() * 18;
    const light = 84 + Math.random() * 8;
    next[m] = formatHsl({ h: hue, s: sat, l: light });
  });
  return next;
}
