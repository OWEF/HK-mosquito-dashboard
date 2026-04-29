export type RiskLevel = "low" | "moderate" | "high";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface MosquitoSurveyArea {
  id: string;
  district: string;
  areaName: string;
  month: string;
  agi: number | null;
  adi: number | null;
  geometry?: GeoJSON.Geometry | null;
  coordinates: Coordinates | null;
}

export interface DistrictAverage {
  district: string;
  averageAgi: number;
  areaCount: number;
}

export interface TrendPoint {
  month: string;
  agi: number;
}
