import { getRiskColor } from "../utils/classifyRisk";
import type { RiskLevel } from "../types/mosquito";

const items: Array<{ risk: RiskLevel; label: string; range: string }> = [
  { risk: "low", label: "Low", range: "AGI < 5%" },
  { risk: "moderate", label: "Moderate", range: "AGI 5%-20%" },
  { risk: "high", label: "High", range: "AGI >= 20%" },
];

interface RiskLegendProps {
  compact?: boolean;
}

export function RiskLegend({ compact = false }: RiskLegendProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-4 text-slate-100 shadow-[0_18px_50px_rgba(0,0,0,0.28)] backdrop-blur-xl">
      <h2 className="text-sm font-semibold text-white">Risk legend</h2>
      <div className={compact ? "mt-3 flex flex-wrap gap-2" : "mt-3 space-y-2"}>
        {items.map((item) => (
          <div key={item.risk} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-sm">
            <span className="flex items-center gap-2 text-slate-100">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: getRiskColor(item.risk) }}
                aria-hidden="true"
              />
              {item.label}
            </span>
            <span className="text-xs text-slate-400">{item.range}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
