import jsPDF from "jspdf";
import { CalendarConfig } from "./types";
import { buildDays } from "./calendar";
import { applyGlobalModifiers, hslToRgb, parseHsl, readableTextOn } from "./colors";

const DAY_HEADERS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const HEADER_HEIGHT = 41; // matches on-screen: padding 14 + ~14 line + padding 12 + 1 border

type RGB = { r: number; g: number; b: number };
const WHITE: RGB = { r: 255, g: 255, b: 255 };

function blendOnWhite(rgb: RGB, alpha: number): RGB {
  return {
    r: Math.round(rgb.r * alpha + WHITE.r * (1 - alpha)),
    g: Math.round(rgb.g * alpha + WHITE.g * (1 - alpha)),
    b: Math.round(rgb.b * alpha + WHITE.b * (1 - alpha)),
  };
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return {
    r: Math.round(a.r * (1 - t) + b.r * t),
    g: Math.round(a.g * (1 - t) + b.g * t),
    b: Math.round(a.b * (1 - t) + b.b * t),
  };
}

function parseCssColor(s: string): { rgb: RGB; alpha: number } {
  const m = s.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\s*\)/i);
  if (m) {
    return {
      rgb: { r: +m[1], g: +m[2], b: +m[3] },
      alpha: m[4] !== undefined ? parseFloat(m[4]) : 1,
    };
  }
  if (s.startsWith("hsl")) {
    return { rgb: hslToRgb(parseHsl(s)), alpha: 1 };
  }
  return { rgb: { r: 200, g: 200, b: 200 }, alpha: 1 };
}

function buildPdf(config: CalendarConfig): jsPDF {
  const { layout, colors, range } = config;
  const days = buildDays(range.start, range.end);
  const rows = days.length / 7;

  const headerHeight = layout.showHeader ? HEADER_HEIGHT : 0;
  const cellW = layout.pageWidth / 7;
  const cellH = layout.cellHeight;
  const pageW = layout.pageWidth;
  const pageH = headerHeight + rows * cellH;

  const pdf = new jsPDF({
    unit: "px",
    format: [pageW, pageH],
    orientation: pageW > pageH ? "landscape" : "portrait",
    hotfixes: ["px_scaling"],
  });
  pdf.setLineCap("butt");
  pdf.setLineJoin("miter");

  // White page background
  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, pageW, pageH, "F");

  // Header
  if (layout.showHeader) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(107, 107, 107); // #6b6b6b
    const headerY = 14 + 11 * 0.85;
    DAY_HEADERS.forEach((h, i) => {
      const cx = i * cellW + cellW / 2;
      pdf.text(h, cx, headerY, { align: "center", charSpace: 1.1 });
    });
    const headerBorder = blendOnWhite({ r: 0, g: 0, b: 0 }, 0.12);
    pdf.setDrawColor(headerBorder.r, headerBorder.g, headerBorder.b);
    pdf.setLineWidth(1);
    pdf.line(0, headerHeight - 0.5, pageW, headerHeight - 0.5);
  }

  // Borders are alpha-blended onto white once
  const borderParsed = parseCssColor(layout.borderColor);
  const borderRgb = blendOnWhite(borderParsed.rgb, borderParsed.alpha);

  // Cells
  days.forEach((day, i) => {
    const col = i % 7;
    const row = Math.floor(i / 7);
    const x = col * cellW;
    const y = headerHeight + row * cellH;

    const baseHsl = colors.monthColors[day.monthIdx] ?? "hsl(0,0%,96%)";
    // Apply saturation/lightness offsets first; opacity handled separately by blending onto white.
    const modifiedHsl = applyGlobalModifiers(baseHsl, {
      satDelta: colors.saturationOffset,
      lightDelta: colors.lightnessOffset,
      opacity: 1,
    });
    const cellRgb = blendOnWhite(hslToRgb(parseHsl(modifiedHsl)), colors.opacity);

    pdf.setFillColor(cellRgb.r, cellRgb.g, cellRgb.b);
    pdf.rect(x, y, cellW, cellH, "F");

    // Borders: right (except last col) + bottom
    if (layout.borderWidth > 0) {
      pdf.setDrawColor(borderRgb.r, borderRgb.g, borderRgb.b);
      pdf.setLineWidth(layout.borderWidth);
      if (col !== 6) pdf.line(x + cellW, y, x + cellW, y + cellH);
      pdf.line(x, y + cellH, x + cellW, y + cellH);
    }

    // Text
    const textHex = readableTextOn(modifiedHsl);
    const textRgb: RGB = textHex === "#ffffff" ? { r: 255, g: 255, b: 255 } : { r: 26, g: 26, b: 26 };
    // "Muted" month prefix: blend text color toward background by 30% — matches on-screen opacity:0.7
    const muted = mix(textRgb, cellRgb, 0.3);

    pdf.setFontSize(layout.fontSize);
    const textY = y + layout.cellPadding + layout.fontSize * 0.85;
    const cx = x + cellW / 2;

    if (layout.showMonthLabel && day.isMonthStart) {
      const [monthAbbr, dayNum] = day.label.split(" ");
      pdf.setFont("helvetica", "bold");
      const monthW = pdf.getTextWidth(monthAbbr);
      const spaceW = pdf.getTextWidth(" ");
      pdf.setFont("helvetica", "normal");
      const dayW = pdf.getTextWidth(dayNum);
      const totalW = monthW + spaceW + dayW;
      const startX = cx - totalW / 2;

      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(muted.r, muted.g, muted.b);
      pdf.text(monthAbbr, startX, textY);

      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(textRgb.r, textRgb.g, textRgb.b);
      pdf.text(dayNum, startX + monthW + spaceW, textY);
    } else {
      const text = day.isMonthStart ? day.label.split(" ")[1] : day.label;
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(textRgb.r, textRgb.g, textRgb.b);
      pdf.text(text, cx, textY, { align: "center" });
    }
  });

  return pdf;
}

export function exportPdf(config: CalendarConfig, filename = "cycle-tracker.pdf") {
  buildPdf(config).save(filename);
}

export function measurePdf(config: CalendarConfig): number {
  const blob = buildPdf(config).output("blob");
  return blob.size;
}
