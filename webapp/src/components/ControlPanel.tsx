import { useMemo } from "react";
import { Shuffle, RotateCcw, Download } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { MonthColorRow } from "./MonthColorRow";
import { PresetGrid } from "./PresetGrid";
import { ImportPaletteDialog } from "./ImportPaletteDialog";
import { DateRangeControl } from "./DateRangeControl";
import { CalendarConfig, DEFAULT_CONFIG, MONTH_NAMES, MonthIdx } from "@/lib/types";
import { uniqueMonthsInRange } from "@/lib/calendar";
import { randomSoftPalette } from "@/lib/randomPalette";
import { applyPresetToMonths, Preset } from "@/lib/presets";

type Props = {
  config: CalendarConfig;
  onChange: (next: CalendarConfig) => void;
  onExport: () => void;
  exporting: boolean;
};

function SliderRow({
  label, value, min, max, step = 1, suffix = "", onChange,
}: {
  label: string; value: number; min: number; max: number; step?: number; suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs">{label}</Label>
        <span className="text-xs tabular-nums text-muted-foreground">{value}{suffix}</span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={(v) => onChange(v[0])}
      />
    </div>
  );
}

export function ControlPanel({ config, onChange, onExport, exporting }: Props) {
  const monthsInRange = useMemo(
    () => uniqueMonthsInRange(config.range.start, config.range.end),
    [config.range.start, config.range.end]
  );

  const setRange = (next: CalendarConfig["range"]) =>
    onChange({ ...config, range: next });
  const setLayout = <K extends keyof CalendarConfig["layout"]>(k: K, v: CalendarConfig["layout"][K]) =>
    onChange({ ...config, layout: { ...config.layout, [k]: v } });
  const setColors = <K extends keyof CalendarConfig["colors"]>(k: K, v: CalendarConfig["colors"][K]) =>
    onChange({ ...config, colors: { ...config.colors, [k]: v } });

  const setMonthColor = (m: MonthIdx, color: string) =>
    setColors("monthColors", { ...config.colors.monthColors, [m]: color });
  const toggleLock = (m: MonthIdx) =>
    setColors("locks", { ...config.colors.locks, [m]: !config.colors.locks[m] });

  const applyPalette = (next: Record<number, string>) =>
    setColors("monthColors", { ...config.colors.monthColors, ...next });

  const applyPreset = (preset: Preset) =>
    setColors(
      "monthColors",
      applyPresetToMonths(preset, config.colors.monthColors, monthsInRange)
    );

  const randomize = () =>
    setColors(
      "monthColors",
      randomSoftPalette(config.colors.monthColors, config.colors.locks, monthsInRange)
    );

  const reset = () => onChange(DEFAULT_CONFIG);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-3 pr-12 md:pr-4">
        <h1 className="text-base font-semibold">Cycle Tracker</h1>
        <p className="text-xs text-muted-foreground">Customize and export</p>
      </div>

      <div className="border-b p-4">
        <DateRangeControl value={config.range} onChange={setRange} />
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <Tabs defaultValue="colors" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="colors">Colors</TabsTrigger>
            <TabsTrigger value="layout">Layout</TabsTrigger>
            <TabsTrigger value="presets">Presets</TabsTrigger>
          </TabsList>

          <TabsContent value="colors" className="space-y-4 pt-4">
            <div className="space-y-2">
              {monthsInRange.map((m) => (
                <MonthColorRow
                  key={m}
                  month={m}
                  color={config.colors.monthColors[m] ?? "hsl(0, 0%, 96%)"}
                  locked={!!config.colors.locks[m]}
                  onColorChange={(c) => setMonthColor(m, c)}
                  onLockToggle={() => toggleLock(m)}
                />
              ))}
              {monthsInRange.length === 0 && (
                <p className="text-xs text-muted-foreground">No months in range — pick a date range above.</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={randomize}>
                <Shuffle className="mr-1 h-3 w-3" />
                Randomize
              </Button>
              <ImportPaletteDialog monthsInRange={monthsInRange} onApply={applyPalette} />
            </div>

            <Separator />

            <div className="space-y-3">
              <p className="text-xs font-medium text-muted-foreground">Global modifiers</p>
              <SliderRow
                label="Softness (saturation)"
                value={config.colors.saturationOffset}
                min={-50}
                max={50}
                onChange={(v) => setColors("saturationOffset", v)}
                suffix="%"
              />
              <SliderRow
                label="Lightness offset"
                value={config.colors.lightnessOffset}
                min={-30}
                max={30}
                onChange={(v) => setColors("lightnessOffset", v)}
                suffix="%"
              />
              <SliderRow
                label="Opacity"
                value={Math.round(config.colors.opacity * 100)}
                min={20}
                max={100}
                onChange={(v) => setColors("opacity", v / 100)}
                suffix="%"
              />
            </div>
          </TabsContent>

          <TabsContent value="layout" className="space-y-5 pt-4">
            <SliderRow
              label="Cell height"
              value={config.layout.cellHeight}
              min={80}
              max={260}
              step={1}
              onChange={(v) => setLayout("cellHeight", v)}
              suffix="px"
            />
            <SliderRow
              label="Cell padding (top)"
              value={config.layout.cellPadding}
              min={0}
              max={40}
              onChange={(v) => setLayout("cellPadding", v)}
              suffix="px"
            />
            <SliderRow
              label="Date font size"
              value={config.layout.fontSize}
              min={9}
              max={28}
              onChange={(v) => setLayout("fontSize", v)}
              suffix="px"
            />
            <SliderRow
              label="Page width"
              value={config.layout.pageWidth}
              min={700}
              max={1600}
              step={10}
              onChange={(v) => setLayout("pageWidth", v)}
              suffix="px"
            />
            <SliderRow
              label="Border width"
              value={config.layout.borderWidth}
              min={0}
              max={4}
              onChange={(v) => setLayout("borderWidth", v)}
              suffix="px"
            />
            <SliderRow
              label="Cell radius"
              value={config.layout.borderRadius}
              min={0}
              max={24}
              onChange={(v) => setLayout("borderRadius", v)}
              suffix="px"
            />

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="show-header" className="text-xs">Show weekday header</Label>
              <Switch
                id="show-header"
                checked={config.layout.showHeader}
                onCheckedChange={(c) => setLayout("showHeader", c)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="show-month-label" className="text-xs">Show month label on 1st</Label>
              <Switch
                id="show-month-label"
                checked={config.layout.showMonthLabel}
                onCheckedChange={(c) => setLayout("showMonthLabel", c)}
              />
            </div>
          </TabsContent>

          <TabsContent value="presets" className="pt-4">
            <PresetGrid onApply={applyPreset} />
            <p className="mt-3 text-[11px] text-muted-foreground">
              Presets map to {monthsInRange.length || 0} month{monthsInRange.length === 1 ? "" : "s"}: {monthsInRange.map((m) => MONTH_NAMES[m]).join(", ") || "—"}.
            </p>
          </TabsContent>
        </Tabs>
      </div>

      <div className="space-y-2 border-t p-4">
        <Button onClick={onExport} disabled={exporting} className="w-full">
          <Download className="mr-2 h-4 w-4" />
          {exporting ? "Exporting..." : "Export PDF"}
        </Button>
        <Button onClick={reset} variant="ghost" size="sm" className="w-full">
          <RotateCcw className="mr-2 h-3 w-3" />
          Reset to defaults
        </Button>
      </div>
    </div>
  );
}
