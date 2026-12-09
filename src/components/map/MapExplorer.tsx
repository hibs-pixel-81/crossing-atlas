"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isMapType, type MapType } from "@/lib/crossing-types";
import { matchContinent, type Continent } from "@/lib/continents";
import type { FeaturedCrossing } from "@/lib/featured";
import {
  FEATURED_DATA_URL,
  MAP_DATA_URL,
  formatSnapshotDate,
  type CrossingCollection,
  type CrossingFeature,
} from "@/lib/map-data";
import { MAPPED_CROSSINGS } from "@/lib/site";
import { FeaturedPanel } from "./FeaturedPanel";
import { FilterToolbar } from "./FilterToolbar";
import { MapCanvas, type MapHandle } from "./MapCanvas";
import { MapControls } from "./MapControls";
import { MapStatus } from "./MapStatus";
import { SidebarTab } from "./SidebarTab";

type Data = { collection: CrossingCollection; featured: FeaturedCrossing[] };
type Status = "loading" | "ready" | "error";

const PANEL_WIDTH = 550; // matches --spacing-panel

/** Filters from the URL, e.g. /map?type=overpass&type=bat&continent=Europe */
function readUrlFilters(): { types: Set<MapType>; continent: Continent | null } {
  const params = new URLSearchParams(window.location.search);
  const types = new Set(params.getAll("type").filter(isMapType));
  return { types, continent: matchContinent(params.get("continent") ?? "") };
}

function writeUrlFilters(types: ReadonlySet<MapType>, continent: Continent | null) {
  const params = new URLSearchParams();
  for (const t of types) params.append("type", t);
  if (continent) params.set("continent", continent);
  const query = params.toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

function matches(
  f: { type: MapType; continent: Continent },
  types: ReadonlySet<MapType>,
  continent: Continent | null,
) {
  return (types.size === 0 || types.has(f.type)) && (!continent || f.continent === continent);
}

/** The last two parts of a place ("A50 motorway near Arnhem, Gelderland, Netherlands" → "Gelderland, Netherlands"). */
function regionOf(place: string): string {
  const parts = place.split(",").map((s) => s.trim());
  return parts.length > 2 ? parts.slice(-2).join(", ") : parts[parts.length - 1];
}

function nearestIndex(list: FeaturedCrossing[], [lng, lat]: [number, number]): number {
  let best = 0;
  let bestDistance = Infinity;
  list.forEach((f, i) => {
    const d = (f.coordinates[0] - lng) ** 2 + (f.coordinates[1] - lat) ** 2;
    if (d < bestDistance) {
      best = i;
      bestDistance = d;
    }
  });
  return best;
}

export default function MapExplorer() {
  const mapRef = useRef<MapHandle>(null);
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<Data | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  const [initial] = useState(readUrlFilters);
  const [types, setTypes] = useState<Set<MapType>>(initial.types);
  const [continent, setContinent] = useState<Continent | null>(initial.continent);
  const [toolbarOpen, setToolbarOpen] = useState(initial.types.size > 0 || initial.continent !== null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Load the data files (again on retry).
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(MAP_DATA_URL).then((r) => (r.ok ? (r.json() as Promise<CrossingCollection>) : Promise.reject(r))),
      fetch(FEATURED_DATA_URL).then((r) => (r.ok ? (r.json() as Promise<FeaturedCrossing[]>) : Promise.reject(r))),
    ])
      .then(([collection, featured]) => {
        if (!cancelled) setData({ collection, featured });
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const plain = useMemo<CrossingFeature[]>(
    () => (data?.collection.features ?? []).filter((f) => !f.properties.featured && matches(f.properties, types, continent)),
    [data, types, continent],
  );

  /** Featured crossings in the current results, west to east (the Prev / Next order). */
  const featuredResults = useMemo(
    () =>
      (data?.featured ?? [])
        .filter((f) => matches(f as { type: MapType; continent: Continent }, types, continent))
        .sort((a, b) => a.coordinates[0] - b.coordinates[0]),
    [data, types, continent],
  );

  const featuredFeatures = useMemo<CrossingFeature[]>(
    () =>
      featuredResults.map((f) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: f.coordinates },
        properties: {
          id: f.id,
          type: f.type as MapType,
          continent: f.continent,
          featured: true,
          name: f.name,
          ...(f.yearOpened ? { opened: f.yearOpened } : {}),
          location: regionOf(f.place),
        },
      })),
    [featuredResults],
  );

  const selectedIndex = featuredResults.findIndex((f) => f.id === selectedId);
  const selected = selectedIndex >= 0 ? featuredResults[selectedIndex] : null;
  const showPanel = panelOpen && selected !== null;

  const select = useCallback(
    (crossing: FeaturedCrossing) => {
      setSelectedId(crossing.id);
      setPanelOpen(true);
      mapRef.current?.flyTo(crossing.coordinates);
    },
    [],
  );

  /** After a filter change: fit the results and open the panel on the nearest featured crossing. */
  const applyFilters = useCallback(
    (nextTypes: Set<MapType>, nextContinent: Continent | null) => {
      setTypes(nextTypes);
      setContinent(nextContinent);
      writeUrlFilters(nextTypes, nextContinent);
      if (!data) return;

      const results = data.collection.features.filter((f) => matches(f.properties, nextTypes, nextContinent));
      if (nextContinent) mapRef.current?.fitTo(results);

      const nextFeatured = data.featured
        .filter((f) => matches(f as { type: MapType; continent: Continent }, nextTypes, nextContinent))
        .sort((a, b) => a.coordinates[0] - b.coordinates[0]);
      const filtering = nextTypes.size > 0 || nextContinent !== null;
      if (filtering && nextFeatured.length > 0) {
        const lngs = results.map((f) => f.geometry.coordinates[0]);
        const lats = results.map((f) => f.geometry.coordinates[1]);
        const center: [number, number] = nextContinent && results.length
          ? [(Math.min(...lngs) + Math.max(...lngs)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2]
          : (mapRef.current?.getCenter() ?? [0, 0]);
        setSelectedId(nextFeatured[nearestIndex(nextFeatured, center)].id);
        setPanelOpen(true);
      } else if (nextFeatured.length === 0) {
        setPanelOpen(false);
      }
    },
    [data],
  );

  // Filters that arrived in the URL are applied once, when the map first becomes ready.
  const appliedInitial = useRef(false);
  const handleReady = () => {
    setStatus("ready");
    if (appliedInitial.current) return;
    appliedInitial.current = true;
    if (initial.types.size > 0 || initial.continent) applyFilters(initial.types, initial.continent);
  };

  const step = (delta: number) => {
    if (featuredResults.length === 0) return;
    const from = selectedIndex >= 0 ? selectedIndex : 0;
    select(featuredResults[(from + delta + featuredResults.length) % featuredResults.length]);
  };

  const openTab = () => {
    const center = mapRef.current?.getCenter() ?? [0, 0];
    select(selected ?? featuredResults[nearestIndex(featuredResults, center)]);
  };

  const retry = () => {
    setStatus("loading");
    setData(null);
    setAttempt((n) => n + 1);
  };

  const snapshot = data ? formatSnapshotDate(data.collection.snapshot) : null;
  const nothingMatches = data !== null && plain.length === 0 && featuredResults.length === 0;

  return (
    <div className="@container relative flex-1 overflow-hidden">
      {data && (
        <MapCanvas
          key={attempt}
          ref={mapRef}
          crossings={plain}
          featured={featuredFeatures}
          selectedId={showPanel ? selectedId : null}
          leftInset={showPanel ? PANEL_WIDTH : 0}
          onSelectFeatured={(id) => {
            const crossing = featuredResults.find((f) => f.id === id);
            if (crossing) select(crossing);
          }}
          onReady={handleReady}
          onError={() => setStatus("error")}
        />
      )}

      {status === "loading" && <MapStatus state="loading" count={MAPPED_CROSSINGS} />}
      {status === "error" && <MapStatus state="error" onRetry={retry} />}

      <div className="absolute top-10 right-[35px] z-20">
        <FilterToolbar
          expanded={toolbarOpen}
          onExpandedChange={setToolbarOpen}
          selectedTypes={types}
          onToggleType={(type) => {
            const next = new Set(types);
            if (next.has(type)) next.delete(type);
            else next.add(type);
            applyFilters(next, continent);
          }}
          continent={continent}
          onContinentChange={(c) => applyFilters(types, c)}
          narrow={showPanel}
        />
        {nothingMatches && (
          <p role="status" className="mt-3 ml-auto w-fit animate-fade-in rounded-card bg-surface-page px-4 py-2 text-label shadow-float">
            No crossings match. Clear the search or change the type filters.
          </p>
        )}
      </div>

      <div className="absolute right-[35px] bottom-[52px] z-20">
        <MapControls
          onZoomIn={() => mapRef.current?.zoomIn()}
          onZoomOut={() => mapRef.current?.zoomOut()}
          onReset={() => mapRef.current?.resetView()}
        />
      </div>

      {showPanel && selected && (
        <div className="absolute inset-y-0 left-0 z-20">
          <FeaturedPanel
            crossing={selected}
            position={selectedIndex + 1}
            total={featuredResults.length}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
            onClose={() => setPanelOpen(false)}
          />
        </div>
      )}
      {!showPanel && featuredResults.length > 0 && status === "ready" && (
        <div className="absolute top-10 left-0 z-20">
          <SidebarTab count={featuredResults.length} onOpen={openTab} />
        </div>
      )}

      {snapshot && (
        <p className="pointer-events-none absolute bottom-1.5 left-1/2 z-10 -translate-x-1/2 rounded-pill bg-surface-page/80 px-3 text-chip text-text-secondary">
          Crossing data from OpenStreetMap, {snapshot}
        </p>
      )}
    </div>
  );
}
