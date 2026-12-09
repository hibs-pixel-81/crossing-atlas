// MapLibre 6 looks for its web worker next to its own bundle file. Bundlers
// rename that file, so the worker is served from public/ instead and the app
// points MapLibre at it with setWorkerUrl (see src/lib/map-data.ts).
// Copied on every dev and build so it always matches the installed version.

import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve("maplibre-gl/package.json")), "dist", "maplibre-gl-worker.mjs");
const target = join(import.meta.dirname, "..", "public", "vendor", "maplibre-gl-worker.mjs");

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
console.log("MapLibre worker → public/vendor/maplibre-gl-worker.mjs");
