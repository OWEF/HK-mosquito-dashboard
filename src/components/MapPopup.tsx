import type { MosquitoSurveyArea } from "../types/mosquito";
import { classifyRisk, getRiskColor, getRiskLabel } from "../utils/classifyRisk";

interface MapPopupProps {
  area: MosquitoSurveyArea;
}

export function MapPopup({ area }: MapPopupProps) {
  const risk = classifyRisk(area.agi);

  return (
    <div className="min-w-[220px] rounded-xl bg-slate-950 p-3 text-slate-100">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">{area.areaName}</p>
          <p className="mt-1 text-xs text-slate-400">{area.district}</p>
        </div>
        <span
          className="rounded-full px-2 py-1 text-[11px] font-semibold text-slate-950"
          style={{ backgroundColor: getRiskColor(risk) }}
        >
          {getRiskLabel(risk)}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-white/10 p-2">
          <p className="text-slate-400">AGI</p>
          <p className="mt-1 font-semibold text-white">{area.agi == null ? "N/A" : `${area.agi.toFixed(1)}%`}</p>
        </div>
        <div className="rounded-lg bg-white/10 p-2">
          <p className="text-slate-400">ADI</p>
          <p className="mt-1 font-semibold text-white">{area.adi == null ? "N/A" : area.adi.toFixed(2)}</p>
        </div>
        <div className="rounded-lg bg-white/10 p-2">
          <p className="text-slate-400">Period</p>
          <p className="mt-1 font-semibold text-white">{area.month}</p>
        </div>
      </div>
    </div>
  );
}
