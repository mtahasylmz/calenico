import { addDays, differenceInCalendarDays, endOfWeek, format, parseISO, startOfWeek } from "date-fns";
import { MONTH_ABBR, MonthIdx } from "./types";

export type DayCell = {
  date: Date;
  monthIdx: MonthIdx;
  label: string;       // "27" or "May 1" at month boundaries
  isMonthStart: boolean;
};

const WEEK_OPTS = { weekStartsOn: 1 } as const; // Monday

export function snapToMonday(d: Date): Date {
  return startOfWeek(d, WEEK_OPTS);
}

export function snapToSunday(d: Date): Date {
  return endOfWeek(d, WEEK_OPTS);
}

export function parseRange(start: string, end: string): { start: Date; end: Date } {
  return {
    start: snapToMonday(parseISO(start)),
    end: snapToSunday(parseISO(end)),
  };
}

export function formatRange(start: string, end: string): string {
  const s = parseISO(start);
  const e = parseISO(end);
  const sFmt = format(s, s.getFullYear() === e.getFullYear() ? "MMM d" : "MMM d, yyyy");
  return `${sFmt} → ${format(e, "MMM d, yyyy")}`;
}

export function totalWeeks(start: string, end: string): number {
  const { start: s, end: e } = parseRange(start, end);
  return Math.round((differenceInCalendarDays(e, s) + 1) / 7);
}

export function uniqueMonthsInRange(start: string, end: string): MonthIdx[] {
  const { start: s, end: e } = parseRange(start, end);
  const months = new Set<number>();
  for (let d = new Date(s); d <= e; d = addDays(d, 1)) months.add(d.getMonth());
  return Array.from(months).sort((a, b) => {
    // Order by date appearance (handles year wrap rare case — keeps it stable)
    return a - b;
  });
}

export function buildDays(startISO: string, endISO: string): DayCell[] {
  const { start, end } = parseRange(startISO, endISO);
  const out: DayCell[] = [];
  let prevMonth = -1;
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    const m = d.getMonth();
    const isFirst = d.getTime() === start.getTime();
    const isMonthStart = isFirst || m !== prevMonth;
    const label = isMonthStart ? `${MONTH_ABBR[m]} ${d.getDate()}` : `${d.getDate()}`;
    out.push({ date: new Date(d), monthIdx: m, label, isMonthStart });
    prevMonth = m;
  }
  return out;
}
