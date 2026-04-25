import { MonthIdx } from "./types";

export type Preset = {
  id: string;
  name: string;
  /** Colors keyed by *position* in the visible month range (0-based). */
  positional: string[];
};

export const PRESETS: Preset[] = [
  {
    id: "turquoise",
    name: "Turquoise (default)",
    positional: [
      "hsl(160, 45%, 89%)",
      "hsl(175, 50%, 87%)",
      "hsl(186, 55%, 85%)",
      "hsl(196, 50%, 86%)",
      "hsl(180, 60%, 83%)",
    ],
  },
  {
    id: "sky",
    name: "Sky",
    positional: [
      "hsl(205, 60%, 92%)",
      "hsl(208, 60%, 88%)",
      "hsl(212, 55%, 85%)",
      "hsl(218, 50%, 87%)",
      "hsl(222, 55%, 84%)",
    ],
  },
  {
    id: "sunset",
    name: "Sunset",
    positional: [
      "hsl(48, 70%, 89%)",
      "hsl(28, 70%, 87%)",
      "hsl(12, 65%, 86%)",
      "hsl(348, 60%, 87%)",
      "hsl(330, 55%, 86%)",
    ],
  },
  {
    id: "sage",
    name: "Sage",
    positional: [
      "hsl(105, 25%, 88%)",
      "hsl(120, 28%, 86%)",
      "hsl(140, 30%, 85%)",
      "hsl(155, 30%, 86%)",
      "hsl(170, 32%, 84%)",
    ],
  },
  {
    id: "pastel-rainbow",
    name: "Pastel Rainbow",
    positional: [
      "hsl(355, 60%, 89%)",
      "hsl(40, 60%, 87%)",
      "hsl(140, 45%, 86%)",
      "hsl(200, 55%, 87%)",
      "hsl(275, 45%, 88%)",
    ],
  },
  {
    id: "mono-slate",
    name: "Mono Slate",
    positional: [
      "hsl(215, 18%, 92%)",
      "hsl(215, 20%, 89%)",
      "hsl(215, 22%, 86%)",
      "hsl(215, 20%, 88%)",
      "hsl(215, 25%, 84%)",
    ],
  },
];

/** Map a positional preset onto the current month range, cycling if needed. */
export function applyPresetToMonths(
  preset: Preset,
  current: Record<number, string>,
  monthsInRange: MonthIdx[]
): Record<number, string> {
  const next = { ...current };
  monthsInRange.forEach((m, i) => {
    next[m] = preset.positional[i % preset.positional.length];
  });
  return next;
}
