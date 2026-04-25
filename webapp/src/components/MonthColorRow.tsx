import { HexColorPicker } from "react-colorful";
import { Lock, Unlock } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { hexToHslString, hslStringToHex } from "@/lib/colors";
import { MONTH_NAMES, MonthIdx } from "@/lib/types";

type Props = {
  month: MonthIdx;
  color: string;
  locked: boolean;
  onColorChange: (next: string) => void;
  onLockToggle: () => void;
};

export function MonthColorRow({ month, color, locked, onColorChange, onLockToggle }: Props) {
  const hex = hslStringToHex(color);

  return (
    <div className="flex items-center gap-2">
      <span className="w-16 text-sm font-medium">{MONTH_NAMES[month]}</span>
      <Popover>
        <PopoverTrigger asChild>
          <button
            className="h-8 flex-1 rounded-md border border-input shadow-sm transition hover:scale-[1.01]"
            style={{ background: color }}
            aria-label={`Pick color for ${MONTH_NAMES[month]}`}
          />
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3" align="start">
          <HexColorPicker color={hex} onChange={(h) => onColorChange(hexToHslString(h))} />
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-muted-foreground">HEX</span>
            <Input
              value={hex}
              onChange={(e) => {
                const v = e.target.value.trim();
                if (/^#?[0-9a-f]{6}$/i.test(v)) onColorChange(hexToHslString(v));
              }}
              className="h-8 font-mono text-xs"
            />
          </div>
        </PopoverContent>
      </Popover>
      <Button
        variant="ghost"
        size="icon"
        onClick={onLockToggle}
        className="h-8 w-8"
        aria-label={locked ? "Unlock color" : "Lock color"}
      >
        {locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4 opacity-40" />}
      </Button>
    </div>
  );
}
