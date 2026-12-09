// Continents a visitor can search the map by. Each crossing in
// data/crossings.geojson carries one of these, set by scripts/fetch-crossings.ts.
// Keep this file free of enums and other syntax Node's type stripping can't run.

export const CONTINENTS = [
  "Europe",
  "North America",
  "Asia",
  "Oceania",
  "Africa",
  "South America",
] as const;

export type Continent = (typeof CONTINENTS)[number];

/** Match what a visitor typed ("eur", "north america") to a continent, or null. */
export function matchContinent(query: string): Continent | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    CONTINENTS.find((c) => c.toLowerCase() === q) ??
    CONTINENTS.find((c) => c.toLowerCase().startsWith(q)) ??
    null
  );
}
