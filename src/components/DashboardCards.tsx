import { Activity, AlertTriangle, CalendarDays, MapPinned } from "lucide-react";

interface DashboardCardsProps {
  latestMonth: string;
  selectedMonth: string;
  monitoredAreas: number;
  averageAgi: number;
  highRiskAreas: number;
  maxAgi: number;
}

const cardBase =
  "rounded-2xl border border-white/10 bg-slate-950/70 p-3 shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur-xl transition hover:border-white/20 hover:bg-slate-950/80 sm:p-4";

export function DashboardCards({
  latestMonth,
  selectedMonth,
  monitoredAreas,
  averageAgi,
  highRiskAreas,
  maxAgi,
}: DashboardCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3">
      <article className={cardBase}>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Latest</p>
          <CalendarDays className="h-4 w-4 text-emerald-300" aria-hidden="true" />
        </div>
        <p className="mt-2 text-xl font-semibold text-white sm:mt-3 sm:text-2xl">{latestMonth}</p>
        <p className="mt-1 text-xs text-slate-400">Viewing {selectedMonth}</p>
      </article>

      <article className={cardBase}>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Areas</p>
          <MapPinned className="h-4 w-4 text-emerald-300" aria-hidden="true" />
        </div>
        <p className="mt-2 text-xl font-semibold text-white sm:mt-3 sm:text-2xl">{monitoredAreas}</p>
        <p className="mt-1 text-xs text-slate-400">Monitored</p>
      </article>

      <article className={cardBase}>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Avg AGI</p>
          <Activity className="h-4 w-4 text-emerald-300" aria-hidden="true" />
        </div>
        <p className="mt-2 text-xl font-semibold text-white sm:mt-3 sm:text-2xl">{averageAgi.toFixed(1)}%</p>
        <p className="mt-1 text-xs text-slate-400">Visible areas</p>
      </article>

      <article className={cardBase}>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">High risk</p>
          <AlertTriangle className="h-4 w-4 text-red-400" aria-hidden="true" />
        </div>
        <p className="mt-2 text-xl font-semibold text-white sm:mt-3 sm:text-2xl">{highRiskAreas}</p>
        <p className="mt-1 text-xs text-slate-400">AGI &gt;= 20%</p>
      </article>

      <article className={`${cardBase} col-span-2`}>
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Maximum AGI</p>
          <AlertTriangle className="h-4 w-4 text-amber-300" aria-hidden="true" />
        </div>
        <p className="mt-2 text-2xl font-semibold text-white sm:mt-3 sm:text-3xl">{maxAgi.toFixed(1)}%</p>
        <p className="mt-1 text-xs text-slate-400">Highest survey-area reading this period</p>
      </article>
    </div>
  );
}
