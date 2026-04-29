import type { MosquitoSurveyArea } from "../types/mosquito";

const surveyAreas = [
  { district: "Central and Western", areaName: "Sai Ying Pun", coordinates: { lat: 22.2856, lng: 114.1429 } },
  { district: "Wan Chai", areaName: "Causeway Bay", coordinates: { lat: 22.2803, lng: 114.1847 } },
  { district: "Eastern", areaName: "Shau Kei Wan", coordinates: { lat: 22.2787, lng: 114.2286 } },
  { district: "Southern", areaName: "Aberdeen", coordinates: { lat: 22.248, lng: 114.155 } },
  { district: "Yau Tsim Mong", areaName: "Mong Kok", coordinates: { lat: 22.3193, lng: 114.1694 } },
  { district: "Sham Shui Po", areaName: "Cheung Sha Wan", coordinates: { lat: 22.337, lng: 114.1557 } },
  { district: "Kowloon City", areaName: "To Kwa Wan", coordinates: { lat: 22.3168, lng: 114.1885 } },
  { district: "Wong Tai Sin", areaName: "Chuk Yuen", coordinates: { lat: 22.3451, lng: 114.1934 } },
  { district: "Kwun Tong", areaName: "Ngau Tau Kok", coordinates: { lat: 22.3152, lng: 114.2195 } },
  { district: "Tsuen Wan", areaName: "Tsuen Wan Town Centre", coordinates: { lat: 22.3717, lng: 114.1132 } },
  { district: "Sha Tin", areaName: "Sha Tin Wai", coordinates: { lat: 22.3796, lng: 114.1919 } },
  { district: "Tuen Mun", areaName: "Tuen Mun Town Centre", coordinates: { lat: 22.3916, lng: 113.9767 } },
  { district: "Yuen Long", areaName: "Tin Shui Wai", coordinates: { lat: 22.4572, lng: 114.0036 } },
  { district: "North", areaName: "Sheung Shui", coordinates: { lat: 22.501, lng: 114.1279 } },
  { district: "Sai Kung", areaName: "Tseung Kwan O", coordinates: { lat: 22.308, lng: 114.2608 } },
];

const monthlyAgi: Record<string, number[]> = {
  "2025-08": [4.2, 7.1, 3.8, 6.4, 11.7, 9.6, 5.9, 12.3, 8.4, 6.8, 4.9, 10.1, 14.5, 7.3, 5.5],
  "2025-09": [5.1, 10.4, 4.5, 8.2, 16.9, 12.8, 9.7, 17.4, 11.2, 8.6, 6.3, 14.9, 19.8, 9.1, 7.4],
  "2025-10": [3.7, 8.6, 4.1, 7.5, 14.2, 11.3, 8.8, 15.1, 10.5, 7.9, 5.6, 13.7, 22.4, 8.5, 6.9],
  "2025-11": [2.6, 5.7, 3.3, 4.9, 8.8, 7.4, 6.1, 10.9, 7.2, 5.1, 4.3, 9.8, 16.2, 6.7, 5.2],
  "2025-12": [1.8, 3.9, 2.2, 3.5, 6.5, 5.8, 4.2, 7.6, 5.3, 3.7, 2.9, 6.4, 11.6, 4.8, 3.5],
  "2026-01": [1.2, 2.8, 1.9, 2.7, 4.9, 4.1, 3.3, 5.6, 4.5, 2.8, 2.2, 5.1, 8.7, 3.6, 2.9],
};

export const sampleMosquitoData: MosquitoSurveyArea[] = Object.entries(monthlyAgi).flatMap(([month, agiValues]) =>
  surveyAreas.map((area, index) => ({
    id: `${month}-${area.district}-${area.areaName}`,
    ...area,
    month,
    agi: agiValues[index],
    adi: Number((agiValues[index] * (0.18 + (index % 4) * 0.035)).toFixed(2)),
    geometry: null,
  })),
);
