// Fetch every OpenStreetMap feature tagged man_made=wildlife_crossing from the
// Overpass API and save it as data/crossings.geojson.
//
//   npm run data:crossings            fetch fresh data, then write the GeoJSON
//   npm run data:crossings -- --cache reuse data/.cache/overpass.json (no network)
//
// Runs with Node's built-in TypeScript support (Node 22.18+ / 23.6+).

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CROSSING_TYPES,
  classifyCrossing,
  isNotYetBuilt,
  type CrossingType,
  type OsmTags,
} from "../src/lib/crossing-types.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_FILE = join(ROOT, "data/.cache/overpass.json");
const OUT_FILE = join(ROOT, "data/crossings.geojson");

const ENDPOINT = "https://overpass-api.de/api/interpreter";
const QUERY = `[out:json][timeout:120];nwr["man_made"="wildlife_crossing"];out center tags;`;
const MAX_ATTEMPTS = 5;

type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: OsmTags;
};

type OverpassResponse = {
  osm3s: { timestamp_osm_base: string };
  elements: OsmElement[];
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * POST the query. The public server refuses plain GET page loads (406) and often
 * answers 429/502/504 when busy, so retry with exponential backoff: 5s, 10s, 20s, 40s.
 */
async function fetchOverpass(): Promise<OverpassResponse> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "crossing-atlas-data-script/0.1",
      },
      body: new URLSearchParams({ data: QUERY }),
    });
    if (res.ok) return (await res.json()) as OverpassResponse;

    const retryable = [429, 502, 503, 504].includes(res.status);
    if (!retryable || attempt === MAX_ATTEMPTS) {
      throw new Error(`Overpass returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }
    const wait = 5000 * 2 ** (attempt - 1);
    console.warn(`Overpass busy (${res.status}); retrying in ${wait / 1000}s…`);
    await sleep(wait);
  }
  throw new Error("unreachable");
}

const round = (n: number) => Math.round(n * 1e5) / 1e5; // ~1 m precision

async function main() {
  const useCache = process.argv.includes("--cache");

  let data: OverpassResponse;
  if (useCache) {
    data = JSON.parse(await readFile(CACHE_FILE, "utf8"));
    console.log(`Using cached response from ${data.osm3s.timestamp_osm_base}`);
  } else {
    data = await fetchOverpass();
    await mkdir(dirname(CACHE_FILE), { recursive: true });
    await writeFile(CACHE_FILE, JSON.stringify(data));
  }

  const counts = Object.fromEntries(CROSSING_TYPES.map((t) => [t, 0])) as Record<
    CrossingType,
    number
  >;
  let excluded = 0;
  let noPoint = 0;
  const features = [];

  for (const el of data.elements) {
    const tags = el.tags ?? {};
    if (isNotYetBuilt(tags)) {
      excluded++;
      continue;
    }
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (lat === undefined || lon === undefined) {
      noPoint++;
      continue;
    }
    const type = classifyCrossing(tags);
    counts[type]++;
    const name = tags["name"] ?? tags["name:en"];
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [round(lon), round(lat)] },
      properties: { id: `${el.type}/${el.id}`, type, ...(name ? { name } : {}) },
    });
  }

  // Stable order keeps diffs small when the data is refreshed.
  features.sort((a, b) => a.properties.id.localeCompare(b.properties.id));

  const snapshot = data.osm3s.timestamp_osm_base;
  const geojson = {
    type: "FeatureCollection",
    snapshot,
    source: "OpenStreetMap contributors, ODbL 1.0 (https://www.openstreetmap.org/copyright)",
    query: QUERY,
    features,
  };
  await mkdir(dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(geojson) + "\n");

  const sum = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`\nSnapshot: ${snapshot}`);
  console.log(`Fetched: ${data.elements.length}`);
  console.log(`Excluded (proposed/construction): ${excluded}`);
  if (noPoint) console.log(`Skipped (no coordinates): ${noPoint}`);
  console.log(`Saved: ${features.length} → data/crossings.geojson\n`);
  for (const t of CROSSING_TYPES) console.log(`  ${t.padEnd(12)} ${counts[t]}`);
  console.log(`  ${"sum".padEnd(12)} ${sum}${sum === features.length ? " ✓" : " ✗ MISMATCH"}`);
  const share = counts.unspecified / features.length;
  console.log(`  unspecified share ${(share * 100).toFixed(1)}%${share < 0.5 ? " ✓" : " ✗ over half"}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
