import { useState } from "react";
import { CalendarRange } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { snapToMonday, snapToSunday, totalWeeks } from "@/lib/calendar";
import { RangeConfig } from "@/lib/types";

type Props = {
  value: RangeConfig;
  onChange: (next: RangeConfig) => void;
};

const toISO = (d: Date) => format(d, "yyyy-MM-dd");

export function DateRangeControl({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const initial: DateRange = { from: parseISO(value.start), to: parseISO(value.end) };
  const [draft, setDraft] = useState<DateRange | undefined>(initial);

  const weeks = totalWeeks(value.start, value.end);
  const formatted = `${format(parseISO(value.start), "MMM d")} → ${format(parseISO(value.end), "MMM d, yyyy")}`;

  const apply = () => {
    if (!draft?.from) return;
    const start = snapToMonday(draft.from);
    const end = snapToSunday(draft.to ?? draft.from);
    onChange({ start: toISO(start), end: toISO(end) });
    setOpen(false);
  };

  const cancel = () => {
    setDraft(initial);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (v) setDraft(initial); }}>
      <PopoverTrigger asChild>
        <button
          className="group flex w-full items-center gap-3 rounded-lg border border-input bg-card p-3 text-left shadow-sm transition hover:bg-accent"
          aria-label="Edit date range"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <CalendarRange className="h-4 w-4" />
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="text-sm font-medium tracking-tight">{formatted}</div>
            <div className="text-[11px] text-muted-foreground">{weeks} weeks · click to edit</div>
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          numberOfMonths={2}
          weekStartsOn={1}
          selected={draft}
          onSelect={setDraft}
          defaultMonth={draft?.from ?? parseISO(value.start)}
          showOutsideDays={false}
        />
        <div className="flex items-center justify-between gap-2 border-t p-3">
          <p className="text-[11px] text-muted-foreground">
            Snaps to Mon → Sun.
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={cancel}>Cancel</Button>
            <Button size="sm" onClick={apply} disabled={!draft?.from}>Apply</Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
