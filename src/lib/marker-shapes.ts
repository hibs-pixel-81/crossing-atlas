// Marker shapes for each crossing type, exported from the Figma marker components
// (Final components → marker-*). One source for both the map icons (rasterized in
// MapView) and the inline icons in chips and the legend.
//
// Each shape takes its colors as CSS values, so chips can pass token variables
// (var(--color-crossing-bat)) and the map can pass resolved hex values.

import type { MapType } from "./crossing-types.ts";

export type MarkerKind = MapType | "featured";

type Colors = { fill: string; ring: string };

type Shape = { width: number; height: number; body: (c: Colors) => string };

const SHAPES: Record<MarkerKind, Shape> = {
  overpass: {
    width: 17,
    height: 17,
    body: ({ fill }) =>
      `<rect x="0.5" y="0.5" width="16" height="16" rx="1.5" style="fill:${fill};stroke:${fill}"/>`,
  },
  underpass: {
    width: 20,
    height: 20,
    body: ({ fill }) =>
      `<path d="M0.94 8.72 8.72.94a1.5 1.5 0 0 1 2.12 0l7.78 7.78a1.5 1.5 0 0 1 0 2.12l-7.78 7.78a1.5 1.5 0 0 1-2.12 0L.94 10.84a1.5 1.5 0 0 1 0-2.12Z" style="fill:${fill};stroke:${fill}" stroke-linejoin="round"/>`,
  },
  culvert: {
    width: 17,
    height: 17,
    body: ({ fill }) => `<circle cx="8.5" cy="8.5" r="8" style="fill:${fill};stroke:${fill}"/>`,
  },
  rope: {
    width: 15,
    height: 15,
    body: ({ fill }) =>
      `<g fill="none" stroke-width="2" stroke-linecap="round" style="stroke:${fill}">` +
      `<path d="M1 4H1.1L1.235 3.965C2.145 3.72911 2.84267 3.53163 3.328 3.37257L3.4 3.34897L3.472 3.32538C3.95733 3.16632 4.44267 3.07499 4.928 3.05141L5 3.04791L5.072 3.04441C5.55733 3.02082 6.04267 2.91428 6.528 2.72479L6.6 2.69668L6.672 2.66856C7.15733 2.47907 7.64267 2.63438 8.128 3.13448L8.2 3.20867L8.272 3.28286C8.75733 3.78296 9.24267 3.74072 9.728 3.15612L9.8 3.0694L9.872 2.98267C10.3573 2.39808 10.8427 2.72573 11.328 3.96563L11.4 4.14957L11.472 4.33351C11.9573 5.57342 12.4427 5.98692 12.928 5.57403L13 5.51278L13.072 5.45152C13.5573 5.03863 13.8303 4.70597 13.891 4.45354L13.9 4.41609L13.9 4H14"/>` +
      `<path d="M14 11H13.9L13.765 10.965C12.855 10.7291 12.1573 10.5316 11.672 10.3726L11.6 10.349L11.528 10.3254C11.0427 10.1663 10.5573 10.075 10.072 10.0514L10 10.0479L9.928 10.0444C9.44267 10.0208 8.95733 9.91428 8.472 9.72479L8.4 9.69668L8.328 9.66856C7.84267 9.47907 7.35733 9.63438 6.872 10.1345L6.8 10.2087L6.728 10.2829C6.24267 10.783 5.75733 10.7407 5.272 10.1561L5.2 10.0694L5.128 9.98267C4.64267 9.39808 4.15733 9.72573 3.672 10.9656L3.6 11.1496L3.528 11.3335C3.04267 12.5734 2.55733 12.9869 2.072 12.574L2 12.5128L1.928 12.4515C1.44267 12.0386 1.16967 11.706 1.109 11.4535L1.1 11.4161L1.1 11H1"/>` +
      `</g>`,
  },
  bat: {
    width: 16,
    height: 18,
    body: ({ fill }) =>
      `<g stroke-width="1" style="fill:${fill};stroke:${fill}">` +
      `<rect width="12.77" height="2.76" rx="1" transform="matrix(.866 -.5 .5 .866 1 7.385)"/>` +
      `<rect width="12.37" height="2.76" rx="1" transform="matrix(.707 -.707 .707 .707 4 14.746)"/>` +
      `</g>`,
  },
  featured: {
    width: 17,
    height: 17,
    body: ({ fill, ring }) =>
      `<circle cx="8.5" cy="8.5" r="8.18" stroke-width=".64" style="fill:${fill};stroke:${ring}"/>` +
      `<path d="M5.1 13.6 8.5 11l3.4 2.6-1.28-4.2 3.4-2.43H9.86L8.5 2.55 7.14 6.97H2.98l3.4 2.43Z" style="fill:#fff"/>`,
  },
};

export function markerSize(kind: MarkerKind): { width: number; height: number } {
  const { width, height } = SHAPES[kind];
  return { width, height };
}

/**
 * Room around a map marker for its drop shadow, in marker pixels per side.
 * Even on all sides, so the marker stays centered on its point.
 */
const MARKER_SHADOW_PAD = 8;

/**
 * Figma's marker shadow (the same two layers as --shadow-panel):
 * 0 1px 2px rgb(0 0 0 / 0.3), then 0 2px 6px 2px rgb(0 0 0 / 0.15).
 * SVG blur takes a standard deviation, half of the CSS blur radius; the spread is a dilate.
 */
const SHADOW_FILTER =
  `<filter id="s" x="-100%" y="-100%" width="300%" height="300%" color-interpolation-filters="sRGB">` +
  `<feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="#000" flood-opacity="0.3" result="a"/>` +
  `<feMorphology in="SourceAlpha" operator="dilate" radius="2"/>` +
  `<feGaussianBlur stdDeviation="3"/><feOffset dy="2"/>` +
  `<feComponentTransfer><feFuncA type="linear" slope="0.15"/></feComponentTransfer>` +
  `<feMerge><feMergeNode/><feMergeNode in="a"/></feMerge>` +
  `</filter>`;

/**
 * Complete SVG document for a marker; `scale` enlarges it for sharp map icons.
 * `shadow` adds the Figma drop shadow and MARKER_SHADOW_PAD of room on every side.
 */
export function markerSvg(kind: MarkerKind, colors: Colors, scale = 1, shadow = false): string {
  const { width, height, body } = SHAPES[kind];
  const pad = shadow ? MARKER_SHADOW_PAD : 0;
  const w = width + pad * 2;
  const h = height + pad * 2;
  const content = shadow ? `${SHADOW_FILTER}<g filter="url(#s)" transform="translate(${pad} ${pad})">${body(colors)}</g>` : body(colors);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${content}</svg>`;
}

/** CSS custom property holding each marker's main color (see globals.css). */
export function markerColorVar(kind: MarkerKind): string {
  return `--color-crossing-${kind}`;
}

export const FEATURED_RING_VAR = "--color-crossing-featured-ring";
