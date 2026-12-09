// Site-wide navigation and the counts quoted in the copy.

export type SectionId = "start" | "numbers" | "why" | "proof";

export const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "start", label: "Start Here" },
  { id: "numbers", label: "By The Numbers" },
  { id: "why", label: "Why They're Built" },
  { id: "proof", label: "Proof It Works" },
];

export const MAP_PATH = "/map";

/**
 * Wildlife crossings in the OpenStreetMap snapshot, after leaving out the 69
 * proposed or under construction. Matches data/crossings.geojson; checked in
 * scripts/build-map-data.ts.
 */
export const MAPPED_CROSSINGS = 2400;
export const FEATURED_COUNT = 20;
