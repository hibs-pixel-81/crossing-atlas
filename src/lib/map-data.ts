// Shapes of the files in public/data, written by scripts/build-map-data.ts and
// read by the map page. Keep this file free of enums so the script can import it.

import type { Continent } from "./continents.ts";
import type { MapType } from "./crossing-types.ts";

export type CrossingProperties = {
  id: string;
  type: MapType;
  continent: Continent;
  featured: boolean;
  name?: string;
  /** When it opened, as written in data/featured.json (featured crossings only). */
  opened?: string;
  /** Region and country, e.g. "Gelderland, Netherlands" (featured crossings only). */
  location?: string;
};

export type CrossingFeature = {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: CrossingProperties;
};

export type CrossingCollection = {
  type: "FeatureCollection";
  /** OpenStreetMap snapshot time, ISO 8601. */
  snapshot: string;
  features: CrossingFeature[];
};

export const MAP_DATA_URL = "/data/crossings.geojson";
export const FEATURED_DATA_URL = "/data/featured.json";
/** Copied from maplibre-gl by scripts/copy-map-worker.ts. */
export const MAP_WORKER_URL = "/vendor/maplibre-gl-worker.mjs";

/** "December 3, 2026" from an ISO timestamp, in UTC so server and browser agree. */
export function formatSnapshotDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
