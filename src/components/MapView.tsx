import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, type ReactNode } from "react";
import { latLngBounds, type LatLngBoundsExpression } from "leaflet";
import { CircleMarker, GeoJSON, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import { MapPopup } from "./MapPopup";
import { RiskLegend } from "./RiskLegend";
import type { MosquitoSurveyArea } from "../types/mosquito";
import { classifyRisk, getRiskColor } from "../utils/classifyRisk";

interface MapViewProps {
  areas: MosquitoSurveyArea[];
  overlay?: ReactNode;
}

export function MapView({ areas, overlay }: MapViewProps) {
  const polygonAreas = useMemo(
    () =>
      areas
        .filter((area) => area.geometry && area.geometry.type !== "Point")
        .map((area) => ({ ...area, geometry: simplifyGeometry(area.geometry) })),
    [areas],
  );
  const markerAreas = useMemo(
    () => areas.filter((area) => area.coordinates && (!area.geometry || area.geometry.type === "Point")),
    [areas],
  );
  const bounds = useMemo(() => getAreasBounds([...polygonAreas, ...markerAreas]), [polygonAreas, markerAreas]);

  function renderPopup(area: MosquitoSurveyArea) {
    return (
      <Popup>
        <MapPopup area={area} />
      </Popup>
    );
  }

  return (
    <section id="map" className="relative min-h-[520px] overflow-hidden rounded-[24px] border border-white/10 bg-[#d8e6ed] shadow-[0_30px_90px_rgba(0,0,0,0.45)] sm:min-h-[640px] xl:min-h-[calc(100vh-300px)]">
      <MapContainer
        center={[22.34, 114.17]}
        zoom={11}
        minZoom={9}
        maxZoom={15}
        maxBounds={[[22.05, 113.72], [22.66, 114.54]]}
        maxBoundsViscosity={0.75}
        preferCanvas
        scrollWheelZoom={false}
        zoomControl
        wheelDebounceTime={90}
        wheelPxPerZoomLevel={100}
        className="absolute inset-0 h-full w-full"
      >
        <FitToBounds bounds={bounds} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {polygonAreas.map((area) => {
          const risk = classifyRisk(area.agi);
          const color = getRiskColor(risk);

          return (
            <GeoJSON
              key={`${area.id}-polygon`}
              data={{
                type: "Feature",
                properties: {},
                geometry: area.geometry!,
              } as GeoJSON.Feature}
              style={{
                color,
                fillColor: color,
                fillOpacity: risk === "high" ? 0.78 : risk === "moderate" ? 0.7 : 0.64,
                opacity: 1,
                weight: risk === "high" ? 2.6 : 1.4,
                interactive: true,
              }}
              eventHandlers={{
                mouseover: (event) => {
                  event.target.setStyle({
                    fillOpacity: 0.96,
                    weight: 4,
                  });
                  event.target.bringToFront();
                },
                mouseout: (event) => {
                  event.target.setStyle({
                    fillOpacity: risk === "high" ? 0.78 : risk === "moderate" ? 0.7 : 0.64,
                    weight: risk === "high" ? 2.6 : 1.4,
                  });
                },
              }}
            >
              {renderPopup(area)}
            </GeoJSON>
          );
        })}

        {markerAreas.map((area) => {
          const risk = classifyRisk(area.agi);
          const color = getRiskColor(risk);

          return (
            <CircleMarker
              key={area.id}
              center={[area.coordinates!.lat, area.coordinates!.lng]}
              radius={area.agi == null ? 10 : Math.max(10, Math.min(26, area.agi * 0.85))}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: risk === "high" ? 0.94 : 0.86,
                opacity: 1,
                weight: risk === "high" ? 4 : 2,
              }}
            >
              {renderPopup(area)}
            </CircleMarker>
          );
        })}
      </MapContainer>

      <div className="pointer-events-none absolute inset-x-3 top-3 z-[450] max-w-[320px] sm:inset-x-4 sm:top-4 sm:max-w-[360px] lg:left-5 lg:right-auto">
        {overlay}
      </div>
      <div className="absolute right-4 top-4 z-[450] hidden max-w-[260px] md:block">
        <RiskLegend compact />
      </div>
    </section>
  );
}

function FitToBounds({ bounds }: { bounds: LatLngBoundsExpression }) {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(bounds, {
      animate: false,
      paddingTopLeft: [20, 20],
      paddingBottomRight: [20, 20],
      maxZoom: 11,
    });
  }, [bounds, map]);

  return null;
}

function getAreasBounds(areas: MosquitoSurveyArea[]): LatLngBoundsExpression {
  const points: Array<[number, number]> = [];

  for (const area of areas) {
    if (area.coordinates) {
      points.push([area.coordinates.lat, area.coordinates.lng]);
    }

    collectGeometryPoints(area.geometry, points);
  }

  if (points.length === 0) {
    return [[22.16, 113.82], [22.57, 114.43]];
  }

  return latLngBounds(points).pad(0.08);
}

function collectGeometryPoints(geometry: GeoJSON.Geometry | null | undefined, points: Array<[number, number]>): void {
  if (!geometry || !("coordinates" in geometry)) {
    return;
  }

  function walk(value: unknown): void {
    if (!Array.isArray(value)) {
      return;
    }

    if (typeof value[0] === "number" && typeof value[1] === "number") {
      points.push([value[1], value[0]]);
      return;
    }

    value.forEach(walk);
  }

  walk(geometry.coordinates);
}

function simplifyGeometry(geometry: GeoJSON.Geometry | null | undefined): GeoJSON.Geometry | null | undefined {
  if (!geometry || !("coordinates" in geometry)) {
    return geometry;
  }

  const step = 3;

  function simplifyRing(ring: GeoJSON.Position[]): GeoJSON.Position[] {
    if (ring.length <= 30) {
      return ring;
    }

    const simplified = ring.filter((_, index) => index % step === 0);
    const first = ring[0];
    const last = ring[ring.length - 1];

    if (first && last && simplified[simplified.length - 1] !== last) {
      simplified.push(last);
    }

    return simplified.length >= 4 ? simplified : ring;
  }

  if (geometry.type === "Polygon") {
    return {
      ...geometry,
      coordinates: geometry.coordinates.map(simplifyRing),
    };
  }

  if (geometry.type === "MultiPolygon") {
    return {
      ...geometry,
      coordinates: geometry.coordinates.map((polygon) => polygon.map(simplifyRing)),
    };
  }

  return geometry;
}
