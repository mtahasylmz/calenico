import { CalendarConfig, DEFAULT_CONFIG } from "./types";

const KEY = "cycle-tracker:config:v1";

export function loadConfig(): CalendarConfig {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      range: { ...DEFAULT_CONFIG.range, ...(parsed.range ?? {}) },
      layout: { ...DEFAULT_CONFIG.layout, ...(parsed.layout ?? {}) },
      colors: {
        ...DEFAULT_CONFIG.colors,
        ...(parsed.colors ?? {}),
        monthColors: { ...DEFAULT_CONFIG.colors.monthColors, ...(parsed.colors?.monthColors ?? {}) },
        locks: { ...DEFAULT_CONFIG.colors.locks, ...(parsed.colors?.locks ?? {}) },
      },
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: CalendarConfig) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cfg));
  } catch {
    /* quota or private mode — ignore */
  }
}
