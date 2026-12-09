"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import {
  LngLatBounds,
  Map as MapLibreMap,
  Popup,
  setWorkerUrl,
  type ExpressionSpecification,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from "maplibre-gl";
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import { TYPE_LABELS } from "@/lib/crossing-types";
import { MAP_WORKER_URL, type CrossingFeature } from "@/lib/map-data";
import {
  CLUSTER_IMAGE_PREFIX,
  FEATURED_IMAGE,
  FEATURED_SELECTED_IMAGE,
  addClusterImage,
  addMarkerImages,
  iconPixelRatio,
  loadClusterFont,
} from "./map-icons";

/** Custom style based on OpenFreeMap Liberty (edited in Maputnik); tiles still come from OpenFreeMap. */
const STYLE_URL = "/map-style.json";
const LOAD_TIMEOUT_MS = 15000;

setWorkerUrl(MAP_WORKER_URL);

/** Figma map frames open on North America. */
export const INITIAL_VIEW = { center: [-97, 40] as [number, number], zoom: 3.3 };

export type MapHandle = {
  fitTo: (features: CrossingFeature[]) => void;
  flyTo: (coordinates: [number, number]) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  getCenter: () => [number, number];
};

type MapCanvasProps = {
  ref?: Ref<MapHandle>;
  /** Plain crossings (clustered). */
  crossings: CrossingFeature[];
  /** Featured crossings (never clustered, drawn on top). */
  featured: CrossingFeature[];
  selectedId: string | null;
  /** Space the open side panel covers, so fits and fly-tos center in the visible map. */
  leftInset: number;
  onSelectFeatured: (id: string) => void;
  onReady: () => void;
  onError: () => void;
};

const toCollection = (features: CrossingFeature[]) => ({
  type: "FeatureCollection" as const,
  features,
});

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value : null);

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, content?: string) {
  const node = document.createElement(tag);
  node.className = className;
  if (content) node.textContent = content;
  return node;
}

/**
 * Figma: Map-Tooltip. Title, location, type, year opened and, for featured
 * crossings, a Learn More button. A row with no data is left out, never guessed.
 * Built with textContent: crossing names come from OpenStreetMap.
 */
function tooltipNode(p: Record<string, unknown>, onLearnMore?: () => void): HTMLElement {
  const root = el("div", "atlas-tooltip");
  root.append(el("p", "atlas-tooltip__title", text(p.name) ?? "Unnamed crossing"));
  const location = text(p.location) ?? text(p.continent);
  if (location) root.append(el("p", "atlas-tooltip__location", location));

  const facts = el("dl", "atlas-tooltip__facts");
  const rows: [string, string | null][] = [
    ["Type", TYPE_LABELS[p.type as keyof typeof TYPE_LABELS] ?? null],
    ["Year opened", text(p.opened)],
  ];
  for (const [label, value] of rows) {
    if (!value) continue;
    const row = el("div", "atlas-tooltip__fact");
    row.append(el("dt", "atlas-tooltip__label", label), el("dd", "atlas-tooltip__value", value));
    facts.append(row);
  }
  if (facts.childElementCount) root.append(facts);

  if (onLearnMore) {
    const button = el("button", "atlas-tooltip__button", "Learn More");
    button.type = "button";
    button.addEventListener("click", onLearnMore);
    root.append(button);
  }
  return root;
}

export function MapCanvas({
  ref,
  crossings,
  featured,
  selectedId,
  leftInset,
  onSelectFeatured,
  onReady,
  onError,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const readyRef = useRef(false);
  const insetRef = useRef(leftInset);
  // Latest data and callbacks, read by the map's event handlers.
  const latest = useRef({ crossings, featured, selectedId, onSelectFeatured, onReady, onError });
  useLayoutEffect(() => {
    insetRef.current = leftInset;
    latest.current = { crossings, featured, selectedId, onSelectFeatured, onReady, onError };
  });

  useImperativeHandle(ref, () => {
    const padding = () => ({ top: 140, bottom: 80, right: 120, left: insetRef.current + 80 });
    return {
      fitTo(features) {
        const map = mapRef.current;
        if (!map || features.length === 0) return;
        const bounds = new LngLatBounds();
        for (const f of features) bounds.extend(f.geometry.coordinates);
        map.fitBounds(bounds, { padding: padding(), maxZoom: 9, duration: 900 });
      },
      flyTo(coordinates) {
        const map = mapRef.current;
        if (!map) return;
        map.flyTo({
          center: coordinates,
          zoom: Math.max(map.getZoom(), 9),
          padding: { top: 0, bottom: 0, right: 0, left: insetRef.current },
          duration: 1200,
        });
      },
      zoomIn: () => mapRef.current?.zoomIn(),
      zoomOut: () => mapRef.current?.zoomOut(),
      resetView: () =>
        mapRef.current?.flyTo({ ...INITIAL_VIEW, padding: { top: 0, bottom: 0, right: 0, left: 0 } }),
      getCenter: () => {
        const c = mapRef.current?.getCenter();
        return c ? [c.lng, c.lat] : INITIAL_VIEW.center;
      },
    };
  }, []);

  // Create the map once.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new MapLibreMap({
      container,
      style: STYLE_URL,
      center: INITIAL_VIEW.center,
      zoom: INITIAL_VIEW.zoom,
      attributionControl: { compact: false },
      dragRotate: false,
      pitchWithRotate: false,
    });
    map.touchZoomRotate.disableRotation();
    mapRef.current = map;

    // Cluster bubbles are drawn on demand, one image per count, in Stevie Sans.
    const ratio = iconPixelRatio();
    // MapLibre 6: only the resolver can supply an image for the request that needs it
    // (a styleimagemissing listener is too late, and the bubble stays blank).
    map.setMissingStyleImageResolver((id) => {
      if (id.startsWith(CLUSTER_IMAGE_PREFIX)) addClusterImage(map, id, ratio);
    });

    const timeout = window.setTimeout(() => {
      if (!readyRef.current) latest.current.onError();
    }, LOAD_TIMEOUT_MS);

    // Before the style loads, any error (style, sprite, tiles blocked) means the map can't show.
    map.on("error", () => {
      if (!readyRef.current) latest.current.onError();
    });

    map.on("load", async () => {
      try {
        await Promise.all([addMarkerImages(map, ratio), loadClusterFont()]);
      } catch {
        latest.current.onError();
        return;
      }

      map.addSource("crossings", {
        type: "geojson",
        data: toCollection(latest.current.crossings),
        cluster: true,
        clusterRadius: 44,
        clusterMaxZoom: 11,
      });
      map.addSource("featured", { type: "geojson", data: toCollection(latest.current.featured) });

      map.addLayer({
        id: "clusters",
        type: "symbol",
        source: "crossings",
        filter: ["has", "point_count"],
        layout: {
          "icon-image": ["concat", CLUSTER_IMAGE_PREFIX, ["to-string", ["get", "point_count_abbreviated"]]],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
        },
      });
      map.addLayer({
        id: "crossing-points",
        type: "symbol",
        source: "crossings",
        filter: ["!", ["has", "point_count"]],
        layout: {
          "icon-image": ["concat", "marker-", ["get", "type"]],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
        },
      });
      map.addLayer({
        id: "featured-points",
        type: "symbol",
        source: "featured",
        layout: {
          "icon-image": ["case", ["==", ["get", "id"], latest.current.selectedId ?? ""], FEATURED_SELECTED_IMAGE, FEATURED_IMAGE],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
          "symbol-sort-key": ["case", ["==", ["get", "id"], latest.current.selectedId ?? ""], 1, 0],
        },
      });

      const tooltip = new Popup({
        closeButton: false,
        closeOnClick: false,
        // Always centered above the marker, 10px clear of a featured marker's top.
        anchor: "bottom",
        offset: 20,
        className: "atlas-popup",
        maxWidth: "none",
      });
      const tooltipEl = () => tooltip.getElement() as HTMLElement | undefined;
      const insideTooltip = (target: EventTarget | null) =>
        target instanceof Node && Boolean(tooltipEl()?.contains(target));

      // The card stays open while the pointer crosses the gap to it, so its button can be clicked.
      let shownKey: string | null = null;
      let hideTimer: number | undefined;
      const hideSoon = () => {
        window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => {
          tooltip.remove();
          shownKey = null;
        }, 200);
      };
      const keepOpen = () => window.clearTimeout(hideTimer);

      // A 24 px square around the pointer, so small markers are easy to hit.
      const HIT = 12;
      const hitBox = (e: MapLayerMouseEvent): [[number, number], [number, number]] => [
        [e.point.x - HIT, e.point.y - HIT],
        [e.point.x + HIT, e.point.y + HIT],
      ];
      const topFeature = (e: MapLayerMouseEvent) =>
        map.queryRenderedFeatures(hitBox(e), {
          layers: ["featured-points", "crossing-points", "clusters"],
        })[0];

      map.on("mousemove", (e) => {
        if (insideTooltip(e.originalEvent.target)) {
          keepOpen();
          return;
        }
        const f = topFeature(e);
        const isMarker = f && (f.layer.id === "featured-points" || f.layer.id === "crossing-points");
        map.getCanvas().style.cursor = f ? "pointer" : "";
        if (!f || !isMarker) {
          if (tooltip.isOpen()) hideSoon();
          return;
        }
        keepOpen();
        const p = f.properties as Record<string, unknown>;
        const key = `${f.layer.id}:${String(p.id)}`;
        if (key === shownKey && tooltip.isOpen()) return;
        shownKey = key;
        const coords = (f.geometry as unknown as { coordinates: [number, number] }).coordinates;
        const learnMore =
          f.layer.id === "featured-points"
            ? () => {
                tooltip.remove();
                shownKey = null;
                latest.current.onSelectFeatured(String(p.id));
              }
            : undefined;
        tooltip.setLngLat(coords).setDOMContent(tooltipNode(p, learnMore));
        // Opened once per marker: re-adding would restart its fade-in.
        if (!tooltip.isOpen()) {
          tooltip.addTo(map);
          tooltipEl()?.addEventListener("mouseenter", keepOpen);
          tooltipEl()?.addEventListener("mouseleave", hideSoon);
        }
      });
      map.on("mouseout", (e) => {
        if (!insideTooltip(e.originalEvent.relatedTarget)) hideSoon();
      });

      map.on("click", async (e) => {
        const f = topFeature(e);
        if (!f) return;
        if (f.layer.id === "featured-points") {
          latest.current.onSelectFeatured(String((f.properties as { id: string }).id));
        } else if (f.layer.id === "clusters") {
          const source = map.getSource<GeoJSONSource>("crossings");
          const clusterId = Number((f.properties as { cluster_id: number }).cluster_id);
          if (!source) return;
          const zoom = await source.getClusterExpansionZoom(clusterId);
          map.easeTo({
            center: (f.geometry as unknown as { coordinates: [number, number] }).coordinates,
            zoom,
          });
        }
      });

      readyRef.current = true;
      window.clearTimeout(timeout);
      latest.current.onReady();
    });

    return () => {
      window.clearTimeout(timeout);
      map.remove();
      mapRef.current = null;
      readyRef.current = false;
    };
  }, []);

  // Push filtered data into the map.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    map.getSource<GeoJSONSource>("crossings")?.setData(toCollection(crossings));
    map.getSource<GeoJSONSource>("featured")?.setData(toCollection(featured));
  }, [crossings, featured]);

  // Swap the selected featured marker to its larger image.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !map.getLayer("featured-points")) return;
    const isSelected: ExpressionSpecification = ["==", ["get", "id"], selectedId ?? ""];
    map.setLayoutProperty("featured-points", "icon-image", ["case", isSelected, FEATURED_SELECTED_IMAGE, FEATURED_IMAGE]);
    map.setLayoutProperty("featured-points", "symbol-sort-key", ["case", isSelected, 1, 0]);
  }, [selectedId]);

  // maplibre-gl.css (unlayered) sets .maplibregl-map to position: relative, which
  // beats Tailwind's layered `absolute`, so the map fills a positioned wrapper.
  return (
    <div className="absolute inset-0">
      <div ref={containerRef} className="size-full" />
    </div>
  );
}
