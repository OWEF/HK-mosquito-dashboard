import { useEffect, useMemo, useState } from "react";
import { AlertCircle, BarChart3, Filter, RefreshCw } from "lucide-react";
import { Charts } from "./components/Charts";
import { DashboardCards } from "./components/DashboardCards";
import { MapView } from "./components/MapView";
import { RiskLegend } from "./components/RiskLegend";
import { Sidebar } from "./components/Sidebar";
import { TopRiskTable } from "./components/TopRiskTable";
import { sampleMosquitoData } from "./data/sampleMosquitoData";
import { loadMosquitoData, loadOfficialPeriodGeometry, type DataSourceKind } from "./services/mosquitoDataService";
import type { DistrictAverage, MosquitoSurveyArea, TrendPoint } from "./types/mosquito";
import { classifyRisk } from "./utils/classifyRisk";

function sortMonths(months: string[]): string[] {
  return [...months].sort((a, b) => a.localeCompare(b));
}

function mean(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function getDistrictAverages(areas: MosquitoSurveyArea[]): DistrictAverage[] {
  const grouped = areas.reduce<Record<string, number[]>>((groups, area) => {
    if (area.agi == null) {
      return groups;
    }

    groups[area.district] = [...(groups[area.district] ?? []), area.agi];
    return groups;
  }, {});

  return Object.entries(grouped)
    .map(([district, values]) => ({
      district,
      averageAgi: mean(values),
      areaCount: values.length,
    }))
    .sort((a, b) => b.averageAgi - a.averageAgi)
    .slice(0, 8);
}

export default function App() {
  const [data, setData] = useState<MosquitoSurveyArea[]>(sampleMosquitoData);
  const [dataSource, setDataSource] = useState<DataSourceKind>("sample");
  const [dataMessage, setDataMessage] = useState("Loading mosquito surveillance records...");
  const [isLoadingData, setIsLoadingData] = useState(true);

  const months = useMemo(() => sortMonths(Array.from(new Set(data.map((area) => area.month)))), [data]);
  const latestMonth = months[months.length - 1] ?? "N/A";
  const [selectedMonth, setSelectedMonth] = useState(latestMonth);
  const [trendTarget, setTrendTarget] = useState("district:Yuen Long");

  async function refreshData() {
    setIsLoadingData(true);
    const result = await loadMosquitoData();
    const resultMonths = sortMonths(Array.from(new Set(result.data.map((area) => area.month))));
    setData(result.data);
    setDataSource(result.source);
    setDataMessage(result.message);
    setSelectedMonth(resultMonths[resultMonths.length - 1] ?? "N/A");
    setIsLoadingData(false);
  }

  useEffect(() => {
    void refreshData();
  }, []);

  useEffect(() => {
    if (months.length > 0 && !months.includes(selectedMonth)) {
      setSelectedMonth(months[months.length - 1]);
    }
  }, [months, selectedMonth]);

  const currentAreas = useMemo(
    () => data.filter((area) => area.month === selectedMonth),
    [data, selectedMonth],
  );

  useEffect(() => {
    const needsGeometry =
      dataSource === "live" &&
      currentAreas.length > 0 &&
      currentAreas.every((area) => !area.geometry && !area.coordinates);

    if (!needsGeometry) {
      return;
    }

    let isCancelled = false;

    async function hydrateSelectedMonthGeometry() {
      try {
        const hydratedRecords = await loadOfficialPeriodGeometry(selectedMonth);

        if (isCancelled || hydratedRecords.length === 0) {
          return;
        }

        setData((existing) => {
          const hydratedIds = new Set(hydratedRecords.map((record) => record.id));
          return [...existing.filter((record) => record.month !== selectedMonth || !hydratedIds.has(record.id)), ...hydratedRecords];
        });
      } catch {
        // Keep the existing attribute-only records visible in charts if geometry hydration fails.
      }
    }

    void hydrateSelectedMonthGeometry();

    return () => {
      isCancelled = true;
    };
  }, [currentAreas, dataSource, selectedMonth]);

  const topAreas = useMemo(
    () =>
      [...currentAreas]
        .filter((area) => area.agi != null)
        .sort((a, b) => (b.agi ?? 0) - (a.agi ?? 0))
        .slice(0, 10),
    [currentAreas],
  );

  const districtAverages = useMemo(() => getDistrictAverages(currentAreas), [currentAreas]);
  const averageAgi = useMemo(() => mean(currentAreas.map((area) => area.agi).filter((agi): agi is number => agi != null)), [
    currentAreas,
  ]);
  const highRiskAreas = currentAreas.filter((area) => classifyRisk(area.agi) === "high").length;
  const maxAgi = useMemo(
    () => Math.max(0, ...currentAreas.map((area) => area.agi).filter((agi): agi is number => agi != null)),
    [currentAreas],
  );

  const trendOptions = useMemo(() => {
    const districts = Array.from(new Set(data.map((area) => area.district))).sort();
    const areas = Array.from(new Set(data.map((area) => area.areaName))).sort();

    return [
      ...districts.map((district) => ({ value: `district:${district}`, label: `${district} district` })),
      ...areas.map((areaName) => ({ value: `area:${areaName}`, label: areaName })),
    ];
  }, [data]);

  const trendData = useMemo<TrendPoint[]>(() => {
    const [type, value] = trendTarget.split(":");

    return months.map((month) => {
      const matching = data.filter((area) => {
        if (area.month !== month || area.agi == null) {
          return false;
        }

        return type === "district" ? area.district === value : area.areaName === value;
      });

      return {
        month,
        agi: mean(matching.map((area) => area.agi ?? 0)),
      };
    });
  }, [data, months, trendTarget]);

  const selectedTrendLabel = trendOptions.find((option) => option.value === trendTarget)?.label ?? "Selected area";

  return (
    <main className="min-h-screen bg-[#06111f] text-slate-100">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_5%,rgba(14,165,233,0.2),transparent_30%),linear-gradient(135deg,#06101d_0%,#071827_55%,#020617_100%)]" />
      <div className="relative flex min-h-screen">
        <Sidebar />

        <aside className="hidden w-[300px] shrink-0 border-r border-white/10 bg-slate-950/55 p-5 backdrop-blur-xl xl:block">
          <div>
            <h1 className="text-2xl font-semibold text-white">HK Mosquito</h1>
            <p className="mt-1 text-lg text-slate-300">Distribution Dashboard</p>
          </div>

          <section id="overview" className="mt-8 space-y-4">
            <DashboardCards
              latestMonth={latestMonth}
              selectedMonth={selectedMonth}
              monitoredAreas={currentAreas.length}
              averageAgi={averageAgi}
              highRiskAreas={highRiskAreas}
              maxAgi={maxAgi}
            />
            <RiskLegend />
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-sm text-slate-300 shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur-xl">
              <p className="font-semibold text-white">What is AGI?</p>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Area Gravidtrap Index is the percentage of gravidtraps positive for Aedes albopictus larvae,
                indicating mosquito activity level.
              </p>
            </div>
          </section>

          <div className="mt-auto pt-10 text-xs text-slate-500">
            <p>Data from</p>
            <p className="mt-1 font-semibold text-red-400">FEHD</p>
            <div className="mt-5 h-px bg-white/10" />
            <p className="mt-5">Latest period</p>
            <p className="mt-1 text-slate-300">{latestMonth}</p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4 lg:p-5">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="xl:hidden">
              <h1 className="text-xl font-semibold text-white">HK Mosquito Distribution Dashboard</h1>
              <p className="mt-1 text-xs text-slate-400">{dataSource === "live" ? "Live FEHD/CSDI data" : "Sample fallback"}</p>
            </div>

            <div className="flex flex-wrap gap-2 sm:ml-auto">
              <label className="flex min-w-0 items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2 text-sm shadow-sm backdrop-blur-xl">
                <Filter className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <select
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  className="min-w-0 bg-transparent text-white outline-none"
                >
                  {months.map((month) => (
                    <option key={month} value={month} className="bg-slate-950">
                      {month}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex min-w-0 items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2 text-sm shadow-sm backdrop-blur-xl">
                <BarChart3 className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                <select
                  value={trendTarget}
                  onChange={(event) => setTrendTarget(event.target.value)}
                  className="max-w-[160px] bg-transparent text-white outline-none sm:max-w-[220px]"
                >
                  {trendOptions.map((option) => (
                    <option key={option.value} value={option.value} className="bg-slate-950">
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={refreshData}
                disabled={isLoadingData}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2 text-sm font-medium text-slate-100 shadow-sm backdrop-blur-xl transition hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 text-emerald-300 ${isLoadingData ? "animate-spin" : ""}`} aria-hidden="true" />
                Refresh
              </button>
            </div>
          </div>

          <MapView
            areas={currentAreas}
            overlay={
              <section className="pointer-events-auto xl:hidden">
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-3 backdrop-blur-xl">
                    <p className="text-[10px] uppercase text-slate-400">Avg AGI</p>
                    <p className="mt-1 text-lg font-semibold text-white">{averageAgi.toFixed(1)}%</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-3 backdrop-blur-xl">
                    <p className="text-[10px] uppercase text-slate-400">High</p>
                    <p className="mt-1 text-lg font-semibold text-white">{highRiskAreas}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-3 backdrop-blur-xl">
                    <p className="text-[10px] uppercase text-slate-400">Max</p>
                    <p className="mt-1 text-lg font-semibold text-white">{maxAgi.toFixed(1)}%</p>
                  </div>
                </div>
              </section>
            }
          />

          <div className="mt-4 hidden items-center gap-2 text-xs text-slate-400 sm:flex">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            {dataMessage}
          </div>

          <section className="mt-4 grid gap-4 2xl:grid-cols-[1.25fr_0.75fr]">
            <Charts
              topAreas={topAreas}
              districtAverages={districtAverages}
              trendData={trendData}
              selectedTrendLabel={selectedTrendLabel}
            />
            <TopRiskTable areas={topAreas} />
          </section>
        </div>
      </div>
    </main>
  );
}
