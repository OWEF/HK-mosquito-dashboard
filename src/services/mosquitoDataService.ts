import { sampleMosquitoData } from "../data/sampleMosquitoData";
import type { MosquitoSurveyArea } from "../types/mosquito";
import { normalizeMosquitoDataset } from "../utils/normalizeData";

export type DataSourceKind = "live" | "sample";

export interface MosquitoDataResult {
  data: MosquitoSurveyArea[];
  source: DataSourceKind;
  message: string;
}

const configuredDataUrl = import.meta.env.VITE_DENGUE_DATA_URL as string | undefined;
const officialArcGisLayerUrl =
  "https://portal.csdi.gov.hk/server/rest/services/common/fehd_rcd_1629966670823_4638/FeatureServer/0/query";
const pageSize = 1000;

function buildOfficialQueryUrl(offset: number, options: { where?: string; returnGeometry?: boolean } = {}): string {
  const params = new URLSearchParams({
    where: options.where ?? "1=1",
    outFields: "*",
    returnGeometry: String(options.returnGeometry ?? true),
    outSR: "4326",
    f: "geojson",
    orderByFields: "PERIOD DESC,OBJECTID ASC",
    resultOffset: String(offset),
    resultRecordCount: String(pageSize),
  });

  return `${officialArcGisLayerUrl}?${params.toString()}`;
}

function buildPeriodsQueryUrl(): string {
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "PERIOD",
    returnGeometry: "false",
    returnDistinctValues: "true",
    orderByFields: "PERIOD DESC",
    f: "json",
  });

  return `${officialArcGisLayerUrl}?${params.toString()}`;
}

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return response.json();
}

async function loadOfficialArcGisPage(where: string, returnGeometry: boolean): Promise<MosquitoSurveyArea[]> {
  const records: MosquitoSurveyArea[] = [];
  let offset = 0;
  let hasMore = true;

  while (hasMore) {
    const payload = await fetchJson(buildOfficialQueryUrl(offset, { where, returnGeometry }));
    const pageRecords = normalizeMosquitoDataset(payload).filter((record) => record.month !== "Unknown period");
    records.push(...pageRecords);

    const featureCount = pageRecords.length;
    const exceededTransferLimit =
      Boolean((payload as { exceededTransferLimit?: boolean }).exceededTransferLimit) ||
      Boolean((payload as { properties?: { exceededTransferLimit?: boolean } }).properties?.exceededTransferLimit);

    hasMore = exceededTransferLimit && featureCount > 0;
    offset += featureCount || pageSize;
  }

  return records;
}

async function loadOfficialPeriods(): Promise<string[]> {
  const payload = (await fetchJson(buildPeriodsQueryUrl())) as { features?: Array<{ attributes?: { PERIOD?: string } }> };

  return Array.from(
    new Set(payload.features?.map((feature) => feature.attributes?.PERIOD).filter((period): period is string => Boolean(period))),
  ).sort((a, b) => b.localeCompare(a));
}

async function loadOfficialArcGisData(): Promise<MosquitoSurveyArea[]> {
  const periods = await loadOfficialPeriods();
  const latestPeriod = periods[0];

  if (!latestPeriod) {
    throw new Error("No published FEHD surveillance periods were found.");
  }

  const latestRecords = await loadOfficialArcGisPage(`PERIOD='${latestPeriod}'`, true);
  const historicalRecords = await loadOfficialArcGisPage(`PERIOD<>'${latestPeriod}'`, false);

  return [...latestRecords, ...historicalRecords];
}

export async function loadOfficialPeriodGeometry(period: string): Promise<MosquitoSurveyArea[]> {
  return loadOfficialArcGisPage(`PERIOD='${period.replace(/'/g, "''")}'`, true);
}

export async function loadMosquitoData(): Promise<MosquitoDataResult> {
  if (!configuredDataUrl) {
    try {
      const data = await loadOfficialArcGisData();

      if (data.length === 0) {
        throw new Error("No usable mosquito surveillance records were found in the official response.");
      }

      return {
        data,
        source: "live",
        message: `Loaded live FEHD/CSDI records. Latest month includes map polygons; history is optimized for charts.`,
      };
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown error";

      return {
        data: sampleMosquitoData,
        source: "sample",
        message: `Official live data unavailable (${detail}). Showing bundled sample records.`,
      };
    }
  }

  if (configuredDataUrl === "sample") {
    return {
      data: sampleMosquitoData,
      source: "sample",
      message: "Using bundled sample records because VITE_DENGUE_DATA_URL is set to sample.",
    };
  }

  try {
    const payload = await fetchJson(configuredDataUrl);
    const normalized = normalizeMosquitoDataset(payload).filter((record) => record.month !== "Unknown period");

    if (normalized.length === 0) {
      throw new Error("No usable mosquito surveillance records were found in the response.");
    }

    return {
      data: normalized,
      source: "live",
      message: `Loaded ${normalized.length} records from configured FEHD/CSDI endpoint.`,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";

    return {
      data: sampleMosquitoData,
      source: "sample",
      message: `Live data unavailable (${detail}). Showing bundled sample records.`,
    };
  }
}
