import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { hexToHslString } from "@/lib/colors";
import { MonthIdx } from "@/lib/types";

type Props = {
  monthsInRange: MonthIdx[];
  onApply: (next: Record<number, string>) => void;
};

export function ImportPaletteDialog({ monthsInRange, onApply }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleApply = () => {
    const matches = text.match(/[0-9a-f]{6}/gi) ?? [];
    if (matches.length < 1) {
      setError("Couldn't find any hex codes. Paste a coolors.co URL or `#aabbcc, #...`.");
      return;
    }
    const next: Record<number, string> = {};
    monthsInRange.forEach((m, i) => {
      const hex = matches[i % matches.length];
      next[m] = hexToHslString(`#${hex}`);
    });
    onApply(next);
    setError(null);
    setOpen(false);
    setText("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full">Import from Coolors</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import palette</DialogTitle>
          <DialogDescription>
            Paste a coolors.co URL or a list of hex codes. Colors are mapped to the months currently in range, cycling if there are fewer codes than months.
          </DialogDescription>
        </DialogHeader>
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="https://coolors.co/aabbcc-ddeeff-... or #aabbcc, #ddeeff, ..."
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleApply}>Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
