import { useEffect, useRef, useState } from "react";
import { CalendarGrid } from "@/components/CalendarGrid";
import { ControlPanel } from "@/components/ControlPanel";
import { CalendarConfig } from "@/lib/types";
import { loadConfig, saveConfig } from "@/lib/storage";
import { exportPdf } from "@/lib/exportPdf";

export default function App() {
  const [config, setConfig] = useState<CalendarConfig>(() => loadConfig());
  const [exporting, setExporting] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => saveConfig(config), 200);
    return () => clearTimeout(t);
  }, [config]);

  const handleExport = async () => {
    setExporting(true);
    try {
      exportPdf(config, "cycle-tracker.pdf");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid h-screen grid-cols-[380px_1fr]">
      <aside className="border-r bg-card">
        <ControlPanel
          config={config}
          onChange={setConfig}
          onExport={handleExport}
          exporting={exporting}
        />
      </aside>
      <main className="overflow-auto bg-muted/40 p-6">
        <div className="inline-block shadow-sm ring-1 ring-black/5">
          <CalendarGrid ref={calendarRef} config={config} />
        </div>
      </main>
    </div>
  );
}
