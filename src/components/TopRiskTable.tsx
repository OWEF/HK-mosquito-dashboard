import type { MosquitoSurveyArea } from "../types/mosquito";
import { classifyRisk, getRiskColor, getRiskLabel } from "../utils/classifyRisk";

interface TopRiskTableProps {
  areas: MosquitoSurveyArea[];
}

export function TopRiskTable({ areas }: TopRiskTableProps) {
  return (
    <section id="areas" className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur-xl">
      <div className="border-b border-white/10 px-4 py-3">
        <h2 className="text-sm font-semibold text-white">Top 10 highest-risk areas</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">District</th>
              <th className="px-4 py-3">AGI</th>
              <th className="px-4 py-3">ADI</th>
              <th className="px-4 py-3">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {areas.map((area) => {
              const risk = classifyRisk(area.agi);

              return (
                <tr key={area.id} className="transition hover:bg-white/[0.06]">
                  <td className="px-4 py-3 font-medium text-slate-100">{area.areaName}</td>
                  <td className="px-4 py-3 text-slate-400">{area.district}</td>
                  <td className="px-4 py-3 text-slate-100">{area.agi == null ? "N/A" : `${area.agi.toFixed(1)}%`}</td>
                  <td className="px-4 py-3 text-slate-400">{area.adi == null ? "N/A" : area.adi.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-2 py-1 text-xs font-medium text-slate-200">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: getRiskColor(risk) }}
                        aria-hidden="true"
                      />
                      {getRiskLabel(risk)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
