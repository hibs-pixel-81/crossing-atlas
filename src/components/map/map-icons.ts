// Images the map draws: crossing markers and cluster bubbles.
//
// MapLibre draws every icon from a bitmap. To keep them as sharp as the SVGs,
// each one is drawn at exactly the size it is shown, at the screen's own pixel
// density, so nothing is ever stretched.

import type { Map as MapLibreMap } from "maplibre-gl";
import { MAP_TYPES } from "@/lib/crossing-types";
import { FEATURED_RING_VAR, markerColorVar, markerSize, markerSvg, type MarkerKind } from "@/lib/marker-shapes";

/** Featured markers are drawn larger than the shape's own 17px, and larger still when selected. */
const FEATURED_SIZE = 20;
const FEATURED_SELECTED_SIZE = 27;

/** A newly selected featured marker starts at its resting size and scales up from there. */
export const FEATURED_SELECTED_SCALE_FROM = FEATURED_SIZE / FEATURED_SELECTED_SIZE;

export const FEATURED_IMAGE = "marker-featured";
export const FEATURED_SELECTED_IMAGE = "marker-featured-selected";
export const CLUSTER_IMAGE_PREFIX = "cluster-";

/** Device pixels per CSS pixel: the screen's own density, and at least 2. */
export function iconPixelRatio(): number {
  return Math.max(2, Math.ceil(window.devicePixelRatio || 1));
}

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function loadSvg(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/** One image per crossing type (`marker-overpass`, …) plus the two featured sizes. */
export async function addMarkerImages(map: MapLibreMap, ratio: number): Promise<void> {
  const ring = cssVar(FEATURED_RING_VAR);
  const images: [id: string, kind: MarkerKind, width: number][] = [
    ...MAP_TYPES.map((kind): [string, MarkerKind, number] => [`marker-${kind}`, kind, markerSize(kind).width]),
    [FEATURED_IMAGE, "featured", FEATURED_SIZE],
    [FEATURED_SELECTED_IMAGE, "featured", FEATURED_SELECTED_SIZE],
  ];
  await Promise.all(
    images.map(async ([id, kind, width]) => {
      const scale = (width / markerSize(kind).width) * ratio;
      const img = await loadSvg(markerSvg(kind, { fill: cssVar(markerColorVar(kind)), ring }, scale, true));
      if (!map.hasImage(id)) map.addImage(id, img, { pixelRatio: ratio });
    }),
  );
}

function clusterFont(): string {
  return `${cssVar("--font-weight-bold")} 12px ${cssVar("--font-sans")}`;
}

/** Waits for Stevie Sans so the first bubbles aren't drawn in a fallback font. */
export async function loadClusterFont(): Promise<void> {
  try {
    await document.fonts.load(clusterFont(), "0123456789k");
  } catch {
    // The fallback font is fine; never block the map on it.
  }
}

/** "128" → 128, "1.2k" → 1200 (MapLibre's abbreviated cluster count). */
function parseCount(label: string): number {
  return label.endsWith("k") ? Number(label.slice(0, -1)) * 1000 : Number(label);
}

/**
 * Bubble radius grows with the count, so a bigger number is always a bigger circle.
 * Logarithmic, so 2,000 isn't 1,000 times the size of 2: 2 → 12px, 10 → 16px,
 * 100 → 21px, 1,000 → 27px.
 */
function clusterRadius(label: string): number {
  const count = Math.max(2, parseCount(label) || 2);
  return Math.round((12 + 5.5 * Math.log10(count / 2)) * 2) / 2;
}

/**
 * Draws a cluster bubble on demand (from the map's `styleimagemissing` event).
 * The id is `cluster-<point_count_abbreviated>`, e.g. `cluster-128` or `cluster-1.2k`.
 * Each count is drawn once and reused.
 */
export function addClusterImage(map: MapLibreMap, id: string, ratio: number): void {
  const label = id.slice(CLUSTER_IMAGE_PREFIX.length);
  const stroke = 2;
  const radius = clusterRadius(label);
  const half = radius + stroke;
  const size = Math.ceil(half * 2 * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(ratio, ratio);

  ctx.beginPath();
  ctx.arc(half, half, radius + stroke / 2, 0, Math.PI * 2);
  ctx.fillStyle = cssVar("--color-surface-page");
  ctx.fill();
  ctx.lineWidth = stroke;
  ctx.strokeStyle = cssVar("--color-border-default");
  ctx.stroke();

  ctx.font = clusterFont();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = cssVar("--color-text-primary");
  ctx.fillText(label, half, half + 0.5);

  if (!map.hasImage(id)) map.addImage(id, ctx.getImageData(0, 0, size, size), { pixelRatio: ratio });
}
