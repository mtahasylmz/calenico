export type MonthIdx = number; // 0-11

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const MONTH_ABBR = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export type RangeConfig = {
  start: string; // ISO date (yyyy-MM-dd) — must be a Monday
  end: string;   // ISO date (yyyy-MM-dd) — must be a Sunday
};

export type LayoutConfig = {
  cellHeight: number;
  cellPadding: number;
  fontSize: number;
  pageWidth: number;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  showHeader: boolean;
  showMonthLabel: boolean;
};

export type ColorConfig = {
  monthColors: Record<number, string>; // keyed by month index 0-11
  locks: Record<number, boolean>;
  opacity: number;
  saturationOffset: number;
  lightnessOffset: number;
};

export type CalendarConfig = {
  range: RangeConfig;
  layout: LayoutConfig;
  colors: ColorConfig;
};

const DEFAULT_MONTH_COLORS: Record<number, string> = {
  0: "hsl(180, 48%, 88%)",
  1: "hsl(170, 48%, 87%)",
  2: "hsl(165, 45%, 88%)",
  3: "hsl(160, 45%, 89%)", // Apr (cycle-tracker default)
  4: "hsl(175, 50%, 87%)", // May
  5: "hsl(186, 55%, 85%)", // Jun
  6: "hsl(196, 50%, 86%)", // Jul
  7: "hsl(180, 60%, 83%)", // Aug
  8: "hsl(190, 50%, 86%)",
  9: "hsl(200, 50%, 85%)",
  10: "hsl(195, 45%, 87%)",
  11: "hsl(185, 45%, 88%)",
};

const DEFAULT_LOCKS: Record<number, boolean> = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => [i, false])
);

export const DEFAULT_CONFIG: CalendarConfig = {
  range: {
    start: "2026-04-27", // Monday
    end:   "2026-08-23", // Sunday
  },
  layout: {
    cellHeight: 172.5,
    cellPadding: 14,
    fontSize: 13,
    pageWidth: 1100,
    borderColor: "rgba(0, 0, 0, 0.08)",
    borderWidth: 1,
    borderRadius: 0,
    showHeader: true,
    showMonthLabel: true,
  },
  colors: {
    monthColors: DEFAULT_MONTH_COLORS,
    locks: DEFAULT_LOCKS,
    opacity: 1,
    saturationOffset: 0,
    lightnessOffset: 0,
  },
};
