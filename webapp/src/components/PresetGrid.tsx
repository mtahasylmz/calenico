import { PRESETS, Preset } from "@/lib/presets";

type Props = {
  onApply: (preset: Preset) => void;
};

export function PresetGrid({ onApply }: Props) {
  return (
    <div className="grid gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.id}
          onClick={() => onApply(p)}
          className="flex items-center gap-2 rounded-md border border-input p-2 text-left transition hover:bg-accent"
        >
          <div className="flex flex-1 overflow-hidden rounded">
            {p.positional.map((c, i) => (
              <div key={i} className="h-7 flex-1" style={{ background: c }} />
            ))}
          </div>
          <span className="text-xs font-medium">{p.name}</span>
        </button>
      ))}
    </div>
  );
}
