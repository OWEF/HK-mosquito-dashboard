import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DistrictAverage, MosquitoSurveyArea, TrendPoint } from "../types/mosquito";

interface ChartsProps {
  topAreas: MosquitoSurveyArea[];
  districtAverages: DistrictAverage[];
  trendData: TrendPoint[];
  selectedTrendLabel: string;
}

const axisStyle = { fontSize: 11, fill: "#94a3b8" };
const panelClass = "rounded-2xl border border-white/10 bg-white/[0.07] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur-xl";

export function Charts({ topAreas, districtAverages, trendData, selectedTrendLabel }: ChartsProps) {
  const topChartData = topAreas.map((area) => ({
    name: area.areaName,
    agi: area.agi ?? 0,
  }));

  return (
    <div id="trends" className="grid gap-4 xl:grid-cols-3">
      <section className={`${panelClass} xl:col-span-2`}>
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-white">Top 10 areas by AGI</h2>
          <p className="mt-1 text-xs text-slate-400">Selected month risk concentration</p>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topChartData} margin={{ top: 8, right: 16, left: 0, bottom: 54 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
              <XAxis dataKey="name" angle={-35} textAnchor="end" interval={0} tick={axisStyle} height={70} />
              <YAxis tick={axisStyle} unit="%" />
              <Tooltip
                contentStyle={{ background: "#020617", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12 }}
                labelStyle={{ color: "#e2e8f0" }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, "AGI"]}
              />
              <Bar dataKey="agi" fill="#f97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className={panelClass}>
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-white">District average AGI</h2>
          <p className="mt-1 text-xs text-slate-400">Visible survey records</p>
        </div>
        <div className="space-y-2.5">
          {districtAverages.map((district) => (
            <div key={district.district}>
              <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                <span className="truncate font-medium text-slate-200">{district.district}</span>
                <span className="text-slate-400">{district.averageAgi.toFixed(1)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-red-500"
                  style={{ width: `${Math.min(100, district.averageAgi * 4)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={`${panelClass} xl:col-span-3`}>
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-white">Monthly AGI trend</h2>
          <p className="mt-1 text-xs text-slate-400">{selectedTrendLabel}</p>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 8, right: 18, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
              <XAxis dataKey="month" tick={axisStyle} />
              <YAxis tick={axisStyle} unit="%" />
              <Tooltip
                contentStyle={{ background: "#020617", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12 }}
                labelStyle={{ color: "#e2e8f0" }}
                formatter={(value: number) => [`${value.toFixed(1)}%`, "AGI"]}
              />
              <Line type="monotone" dataKey="agi" stroke="#f97316" strokeWidth={2.5} dot={{ r: 4, fill: "#f97316" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
