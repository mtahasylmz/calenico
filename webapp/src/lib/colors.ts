export type HSL = { h: number; s: number; l: number };

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function parseHsl(input: string): HSL {
  const m = input.match(/hsla?\(\s*(-?\d*\.?\d+)[,\s]+(-?\d*\.?\d+)%[,\s]+(-?\d*\.?\d+)%/i);
  if (m) return { h: parseFloat(m[1]), s: parseFloat(m[2]), l: parseFloat(m[3]) };
  // Fall back to hex
  const hex = input.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$|^[0-9a-f]{6}$/i.test(hex)) {
    return rgbToHsl(hexToRgb(hex));
  }
  return { h: 0, s: 0, l: 50 };
}

export function formatHsl({ h, s, l }: HSL, alpha = 1): string {
  if (alpha >= 1) return `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%)`;
  return `hsla(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%, ${alpha.toFixed(2)})`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let h = hex.replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }: { r: number; g: number; b: number }): string {
  const toHex = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl({ r, g, b }: { r: number; g: number; b: number }): HSL {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)); break;
      case gn: h = (bn - rn) / d + 2; break;
      case bn: h = (rn - gn) / d + 4; break;
    }
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: HSL): { r: number; g: number; b: number } {
  const sn = s / 100, ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0, g = 0, b = 0;
  if (0 <= hp && hp < 1) [r, g, b] = [c, x, 0];
  else if (1 <= hp && hp < 2) [r, g, b] = [x, c, 0];
  else if (2 <= hp && hp < 3) [r, g, b] = [0, c, x];
  else if (3 <= hp && hp < 4) [r, g, b] = [0, x, c];
  else if (4 <= hp && hp < 5) [r, g, b] = [x, 0, c];
  else if (5 <= hp && hp < 6) [r, g, b] = [c, 0, x];
  const m = ln - c / 2;
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

export function hslStringToHex(input: string): string {
  return rgbToHex(hslToRgb(parseHsl(input)));
}

export function hexToHslString(hex: string): string {
  return formatHsl(rgbToHsl(hexToRgb(hex)));
}

export function applyGlobalModifiers(
  base: string,
  opts: { satDelta: number; lightDelta: number; opacity: number }
): string {
  const hsl = parseHsl(base);
  const out: HSL = {
    h: hsl.h,
    s: clamp(hsl.s + opts.satDelta, 0, 100),
    l: clamp(hsl.l + opts.lightDelta, 0, 100),
  };
  return formatHsl(out, opts.opacity);
}

export function readableTextOn(bg: string): string {
  const { l } = parseHsl(bg);
  return l < 60 ? "#ffffff" : "#1a1a1a";
}
