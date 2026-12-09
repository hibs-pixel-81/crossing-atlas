// Crossing types and the rule that assigns one to each OpenStreetMap feature.
// Shared by the data script (scripts/fetch-crossings.ts) and the app.
// Keep this file free of enums and other syntax Node's type stripping can't run.

export const CROSSING_TYPES = [
  "underpass",
  "overpass",
  "culvert",
  "bat",
  "rope",
  "unspecified",
] as const;

export type CrossingType = (typeof CROSSING_TYPES)[number];

/**
 * Types shown on the map, in the order of the Figma filter chips.
 * "unspecified" crossings stay in the data file but are not plotted.
 */
export const MAP_TYPES = ["overpass", "underpass", "culvert", "rope", "bat"] as const;

export type MapType = (typeof MAP_TYPES)[number];

export const TYPE_LABELS: Record<CrossingType, string> = {
  overpass: "Overpass",
  underpass: "Underpass",
  culvert: "Culvert",
  rope: "Rope",
  bat: "Bat",
  unspecified: "Unspecified",
};

export function isMapType(value: string): value is MapType {
  return (MAP_TYPES as readonly string[]).includes(value);
}

export type OsmTags = Record<string, string>;

/** A tag counts as present only if it has a value other than "no". */
function has(tags: OsmTags, key: string): boolean {
  const value = tags[key];
  return value !== undefined && value !== "no";
}

/**
 * Assign a crossing type from OSM tags. Rules run in order and the first match wins:
 * 1. wildlife_crossing=bat*                                   → bat
 * 2. wildlife_crossing contains rope|glider|squirrel|dormouse → rope (rope/canopy)
 * 3. wildlife_crossing contains amphibian|otter|fauna_culvert,
 *    or tunnel=culvert                                        → culvert (small-animal)
 * 4. bridge=* (not "no"), or wildlife_crossing is one of
 *    bridge|green_bridge|ecoduct|overpass|livestock_overpass  → overpass
 * 5. tunnel=* (not "no")                                      → underpass
 * 6. layer above 0 (sits above the road)                      → overpass
 * 7. layer below 0 (sits below the road)                      → underpass
 * 8. anything else                                            → unspecified
 *
 * Rules 6–7 are an inference, not an explicit tag: they rescue crossings such as
 * Wallis Annenberg (layer=2) and Zanderij Crailoo (layer=1) that have no bridge tag.
 */
const OVERPASS_VALUES = new Set([
  "bridge",
  "green_bridge",
  "ecoduct",
  "overpass",
  "livestock_overpass",
]);

export function classifyCrossing(tags: OsmTags): CrossingType {
  const wc = (tags["wildlife_crossing"] ?? "").toLowerCase();

  if (wc.startsWith("bat")) return "bat";
  if (/rope|glider|squirrel|dormouse/.test(wc)) return "rope";
  if (/amphibian|otter|fauna_culvert/.test(wc) || tags["tunnel"] === "culvert") {
    return "culvert";
  }
  if (has(tags, "bridge") || OVERPASS_VALUES.has(wc)) return "overpass";
  if (has(tags, "tunnel")) return "underpass";

  const layer = Number.parseFloat(tags["layer"] ?? ""); // tolerates values like "-1."
  if (layer > 0) return "overpass";
  if (layer < 0) return "underpass";
  return "unspecified";
}

/**
 * True for crossings that are proposed or still being built: any tag whose key is
 * `proposed` or `construction`, or starts with `proposed:` / `construction:`,
 * plus `waterway=construction`.
 */
export function isNotYetBuilt(tags: OsmTags): boolean {
  if (tags["waterway"] === "construction") return true;
  return Object.keys(tags).some((key) => /^(proposed|construction)(:|$)/.test(key));
}
