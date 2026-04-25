import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { CalendarGrid } from "@/components/CalendarGrid";
import { ControlPanel } from "@/components/ControlPanel";
import { Button } from "@/components/ui/button";
import { CalendarConfig } from "@/lib/types";
import { loadConfig, saveConfig } from "@/lib/storage";
import { exportPdf } from "@/lib/exportPdf";

export default function App() {
  const [config, setConfig] = useState<CalendarConfig>(() => loadConfig());
  const [exporting, setExporting] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => saveConfig(config), 200);
    return () => clearTimeout(t);
  }, [config]);

  const handleExport = async () => {
    setExporting(true);
    try {
      exportPdf(config, "cycle-tracker.pdf");
      setControlsOpen(false);
    } finally {
      setExporting(false);
    }
  };

  const panel = (
    <ControlPanel
      config={config}
      onChange={setConfig}
      onExport={handleExport}
      exporting={exporting}
    />
  );

  return (
    <div className="flex h-[100dvh] w-full flex-col md:grid md:h-screen md:grid-cols-[340px_1fr] lg:grid-cols-[380px_1fr]">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b bg-card px-4 py-3 md:hidden">
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold">Cycle Tracker</h1>
          <p className="text-[11px] text-muted-foreground">Customize and export</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setControlsOpen(true)}
          aria-label="Open controls"
        >
          <Menu className="mr-2 h-4 w-4" />
          Customize
        </Button>
      </header>

      <aside className="hidden h-screen border-r bg-card md:block">{panel}</aside>

      <DialogPrimitive.Root open={controlsOpen} onOpenChange={setControlsOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay
            className="fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 md:hidden"
          />
          <DialogPrimitive.Content
            className="fixed inset-y-0 right-0 z-50 flex w-[88vw] max-w-sm flex-col bg-card shadow-xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right md:hidden"
          >
            <DialogPrimitive.Title className="sr-only">Customize calendar</DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Adjust colors, layout, and presets for the cycle tracker calendar.
            </DialogPrimitive.Description>
            <DialogPrimitive.Close
              className="absolute right-3 top-3 z-10 rounded-md p-1 text-muted-foreground opacity-80 transition hover:bg-accent hover:opacity-100"
              aria-label="Close controls"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
            {panel}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <main className="min-w-0 flex-1 overflow-auto bg-muted/40 p-3 sm:p-4 md:p-6">
        <div className="inline-block shadow-sm ring-1 ring-black/5">
          <CalendarGrid ref={calendarRef} config={config} />
        </div>
      </main>
    </div>
  );
}
