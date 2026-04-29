import type { Coordinates, MosquitoSurveyArea } from "../types/mosquito";

type RawMosquitoRecord = Record<string, unknown>;
type GeoJsonFeature = {
  type: "Feature";
  id?: string | number;
  properties?: RawMosquitoRecord | null;
  geometry?: GeoJSON.Geometry | null;
};

function parseNumber(value: unknown): number | null {
  if (value == null || value === "") {
    return null;
  }

  const cleaned = String(value).replace("%", "").trim();
  const parsed = Number(cleaned);

  return Number.isFinite(parsed) ? parsed : null;
}

function firstPresent(record: RawMosquitoRecord, keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] != null && record[key] !== "") {
      return record[key];
    }
  }

  return undefined;
}

function flattenGeoJsonCoordinates(coordinates: GeoJSON.Position[] | GeoJSON.Position[][] | GeoJSON.Position[][][]): GeoJSON.Position[] {
  const flat: GeoJSON.Position[] = [];

  function walk(value: unknown): void {
    if (!Array.isArray(value)) {
      return;
    }

    if (typeof value[0] === "number" && typeof value[1] === "number") {
      flat.push(value as GeoJSON.Position);
      return;
    }

    value.forEach(walk);
  }

  walk(coordinates);
  return flat;
}

function coordinatesFromGeometry(geometry: GeoJSON.Geometry | null | undefined): Coordinates | null {
  if (!geometry) {
    return null;
  }

  if (geometry.type === "Point") {
    const [lng, lat] = geometry.coordinates;
    return typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null;
  }

  if ("coordinates" in geometry) {
    const positions = flattenGeoJsonCoordinates(
      geometry.coordinates as GeoJSON.Position[] | GeoJSON.Position[][] | GeoJSON.Position[][][],
    );

    if (positions.length === 0) {
      return null;
    }

    const sums = positions.reduce(
      (total, [lng, lat]) => ({
        lat: total.lat + (typeof lat === "number" ? lat : 0),
        lng: total.lng + (typeof lng === "number" ? lng : 0),
      }),
      { lat: 0, lng: 0 },
    );

    return {
      lat: sums.lat / positions.length,
      lng: sums.lng / positions.length,
    };
  }

  return null;
}

function parseCoordinates(record: RawMosquitoRecord): Coordinates | null {
  const lat = parseNumber(firstPresent(record, ["lat", "latitude", "Latitude", "LATITUDE", "LAT", "y", "Y"]));
  const lng = parseNumber(
    firstPresent(record, ["lng", "lon", "long", "longitude", "Longitude", "LONGITUDE", "LON", "LONG", "x", "X"]),
  );

  if (lat == null || lng == null) {
    return null;
  }

  return { lat, lng };
}

export function normalizeMosquitoRecord(record: RawMosquitoRecord, index = 0): MosquitoSurveyArea {
  const geometry = (record.geometry as GeoJSON.Geometry | undefined) ?? null;
  const district = String(
    firstPresent(record, ["district", "District", "DISTRICT", "district_en", "DISTRICT_EN", "District_EN"]) ??
      "Unknown district",
  );
  const areaName = String(
    firstPresent(record, [
      "areaName",
      "surveyArea",
      "Survey Area",
      "Survey area",
      "SURVEY_AREA",
      "survey_area",
      "LOCATION",
      "Location",
      "location",
      "Area",
      "AREA",
      "area_en",
      "AREA_EN",
    ]) ??
      `Survey area ${index + 1}`,
  );
  const month = String(
    firstPresent(record, ["month", "Month", "MONTH", "period", "Period", "PERIOD", "Survey Period", "SURVEY_PERIOD"]) ??
      "Unknown period",
  );

  return {
    id: String(record.id ?? record.ID ?? `${district}-${areaName}-${month}-${index}`),
    district,
    areaName,
    month,
    agi: parseNumber(
      firstPresent(record, [
        "agi",
        "AGI",
        "Area Gravidtrap Index",
        "Area_Gravidtrap_Index",
        "AREA_GRAVIDTRAP_INDEX",
        "area_gravidtrap_index",
      ]),
    ),
    adi: parseNumber(
      firstPresent(record, [
        "adi",
        "ADI",
        "Area Density Index",
        "Area_Density_Index",
        "AREA_DENSITY_INDEX",
        "area_density_index",
      ]),
    ),
    geometry,
    coordinates: parseCoordinates(record) ?? coordinatesFromGeometry(geometry),
  };
}

export function normalizeMosquitoData(records: RawMosquitoRecord[]): MosquitoSurveyArea[] {
  return records.map((record, index) => normalizeMosquitoRecord(record, index));
}

export function normalizeMosquitoDataset(payload: unknown): MosquitoSurveyArea[] {
  if (Array.isArray(payload)) {
    return normalizeMosquitoData(payload as RawMosquitoRecord[]);
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const objectPayload = payload as RawMosquitoRecord;

  if (Array.isArray(objectPayload.features)) {
    return (objectPayload.features as GeoJsonFeature[]).map((feature, index) =>
      normalizeMosquitoRecord(
        {
          ...(feature.properties ?? {}),
          id: feature.id,
          geometry: feature.geometry ?? null,
        },
        index,
      ),
    );
  }

  const nestedRecords = firstPresent(objectPayload, ["records", "results", "data", "items", "value"]);

  if (Array.isArray(nestedRecords)) {
    return normalizeMosquitoData(nestedRecords as RawMosquitoRecord[]);
  }

  return [];
}
