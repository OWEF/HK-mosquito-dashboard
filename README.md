# HK Mosquito Distribution Dashboard

An interactive public-health dashboard for visualizing mosquito risk distribution across Hong Kong survey areas. It is built with React, Vite, TypeScript, React-Leaflet, Recharts, and Tailwind CSS.

## Data Source

The app is designed for Hong Kong DATA.GOV.HK / Food and Environmental Hygiene Department Dengue Vector Surveillance data, especially fields such as district, survey area, Area Gravidtrap Index (AGI), Area Density Index (ADI), month or survey period, and geometry or coordinates.

Official references:

- DATA.GOV.HK dataset: <https://data.gov.hk/en-data/dataset/hk-fehd-fehddengue-fehd-dengue-surveillance>
- DATA.GOV.HK resource page: <https://data.gov.hk/en-data/dataset/hk-fehd-fehddengue-fehd-dengue-surveillance/resource/4a37f965-f3b3-4902-a802-8ee6ad5e46a2>
- CSDI dataset landing page: <https://portal.csdi.gov.hk/geoportal/?datasetId=fehd_rcd_1629966670823_4638&lang=en>
- FEHD gravidtrap index update: <https://www.fehd.gov.hk/english/pestcontrol/dengue_fever/Dengue_Fever_Gravidtrap_Index_Update.html>

The app loads the official CSDI ArcGIS FeatureServer by default at runtime:

```text
https://portal.csdi.gov.hk/server/rest/services/common/fehd_rcd_1629966670823_4638/FeatureServer/0/query
```

This live layer currently exposes `DISTRICT`, `LOCATION`, `PERIOD`, `AGI`, `ADI`, and polygon geometry. The dashboard still ships with realistic local sample data as a fallback when the live service is unavailable.

## Run Locally

```bash
npm install
npm run dev
```

Local app URL:

```text
http://127.0.0.1:5173/
```

For a production check:

```bash
npm run build
```

## Replace Sample Data With Live Government Data

No configuration is required for the official CSDI/FEHD live layer. The app fetches it automatically when it starts.

To override the source, copy `.env.example` to `.env.local` and point `VITE_DENGUE_DATA_URL` at another JSON or GeoJSON endpoint:

```bash
VITE_DENGUE_DATA_URL=https://example.gov.hk/path/to/dengue-surveillance.geojson
```

Then run:

```bash
npm run dev
```

The loader will:

1. Fetch the official CSDI/FEHD ArcGIS FeatureServer, or a configured override endpoint.
2. Normalize arrays, GeoJSON `FeatureCollection` payloads, or common `{ records: [...] }` API shapes.
3. Map source fields to the `MosquitoSurveyArea` type in `src/types/mosquito.ts`.
4. Render polygons when official geometry is present, or centroid markers when only coordinates are available.
5. Fall back to `sampleMosquitoData` when the live API is unavailable or incomplete.

## Features

- Interactive Hong Kong map with colored survey-area markers.
- Risk classification based on AGI: low under 5%, moderate from 5% to below 20%, high at 20% or above.
- Month filter for map, cards, charts, and table.
- Summary cards for latest month, monitored areas, average AGI, and high-risk areas.
- Top 10 risk ranking by AGI.
- District average AGI ranking.
- Monthly trend chart for a selected district or survey area.
- Live endpoint configuration through `VITE_DENGUE_DATA_URL`.
- GeoJSON polygon rendering when source geometry is available.
- Graceful handling for missing AGI, ADI, and coordinates.

## Future Improvements

- Integrate Hong Kong Observatory weather data.
- Add rainfall and temperature correlation.
- Add dengue case overlay.
- Add prediction model for mosquito risk.
- Add automatic monthly data refresh.
- Add a preset CSDI WFS request once the exact service URL is exposed from the Dataset API Explorer.
