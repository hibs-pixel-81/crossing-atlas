// Featured crossings: the hand-researched stories shown in the map's side panel.
// Data lives in data/featured.json, keyed by OpenStreetMap id ("way/123"), or by
// "manual/<slug>" for crossings that aren't in OpenStreetMap yet (those carry
// their own coordinates). Keep this file free of enums so the build script can import it.

import type { Continent } from "./continents.ts";
import type { CrossingType } from "./crossing-types.ts";

export type Fact = { text: string; sourceUrl: string };
export type Source = { label: string; url: string };
export type Photo = {
  src: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  /** Optional CSS object-position for the panel's crop, e.g. "50% 100%" when the crossing sits low in the frame. */
  position?: string;
};

export type FeaturedEntry = {
  name: string;
  place: string;
  type: CrossingType;
  continent: Continent;
  /** Only for crossings not in OpenStreetMap: [longitude, latitude]. */
  coordinates?: [number, number];
  /** Free text, because sources give anything from a date to "built in stages". */
  yearOpened: string | null;
  whyBuilt: string | null;
  impact: string | null;
  facts: Fact[];
  sources: Source[];
  photo: Photo | null;
  /** Open questions for the reviewer. Never shown in the app. */
  review: string[];
};

export type FeaturedFile = {
  status: string;
  crossings: Record<string, FeaturedEntry>;
};

export type FeaturedCrossing = FeaturedEntry & {
  id: string;
  coordinates: [number, number];
  inOsm: boolean;
};

/** Text for any field the research couldn't document. */
export const NOT_DOCUMENTED = "Not documented";

export function isManualId(id: string): boolean {
  return id.startsWith("manual/");
}
