// Prepare the files the map page downloads, from the committed data files:
//
//   data/crossings.geojson + data/featured.json
//     → public/data/crossings.geojson  every plotted crossing (unspecified ones left out)
//     → public/data/featured.json      featured crossings with coordinates resolved
//
// Runs before `next dev` and `next build` (see package.json). The output is
// generated, so it is git-ignored.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isMapType } from "../src/lib/crossing-types.ts";
import { isManualId, type FeaturedCrossing, type FeaturedFile } from "../src/lib/featured.ts";
import type { CrossingFeature, CrossingCollection } from "../src/lib/map-data.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

type SourceFeature = {
  geometry: { coordinates: [number, number] };
  properties: { id: string; type: string; continent?: string; name?: string };
};

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(join(ROOT, path), "utf8")) as T;
}

async function main() {
  const source = await readJson<{ snapshot: string; features: SourceFeature[] }>(
    "data/crossings.geojson",
  );
  const featuredFile = await readJson<FeaturedFile>("data/featured.json");
  const byId = new Map(source.features.map((f) => [f.properties.id, f]));

  const featured: FeaturedCrossing[] = [];
  for (const [id, entry] of Object.entries(featuredFile.crossings)) {
    const osm = byId.get(id);
    const coordinates = entry.coordinates ?? osm?.geometry.coordinates;
    if (!coordinates) throw new Error(`Featured ${id} has no coordinates and isn't in the OSM data`);
    if (!isManualId(id) && !osm) throw new Error(`Featured ${id} isn't in data/crossings.geojson`);
    featured.push({ ...entry, id, coordinates, inOsm: !isManualId(id) });
  }
  const featuredIds = new Set(featured.map((f) => f.id));

  const features: CrossingFeature[] = [];
  for (const f of source.features) {
    const { id, type, continent, name } = f.properties;
    if (featuredIds.has(id) || !isMapType(type) || !continent) continue;
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: f.geometry.coordinates },
      properties: { id, type, continent, featured: false, ...(name ? { name } : {}) },
    } as CrossingFeature);
  }
  for (const f of featured) {
    if (!isMapType(f.type)) throw new Error(`Featured ${f.id} has unplottable type ${f.type}`);
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: f.coordinates },
      properties: { id: f.id, type: f.type, continent: f.continent, featured: true, name: f.name },
    });
  }

  const collection: CrossingCollection = {
    type: "FeatureCollection",
    snapshot: source.snapshot,
    features,
  };

  const outDir = join(ROOT, "public/data");
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, "crossings.geojson"), JSON.stringify(collection));
  await writeFile(join(outDir, "featured.json"), JSON.stringify(featured));
  console.log(
    `Map data: ${features.length} crossings plotted (${featured.length} featured) → public/data/`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
