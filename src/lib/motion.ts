import type { CSSProperties } from "react";

// Motion values for code that animates outside CSS (the map and the count-ups).
// The durations live in globals.css (:root, --duration-*); this reads them so there is one source.

export type MotionDuration = "marker" | "image" | "camera-step" | "camera" | "camera-intro" | "count";

const FALLBACK_MS: Record<MotionDuration, number> = {
  marker: 200,
  image: 600,
  "camera-step": 600,
  camera: 800,
  "camera-intro": 1000,
  count: 1000,
};

/** A --duration-* token in milliseconds, or 0 when the visitor asks for reduced motion. */
export function durationMs(name: MotionDuration): number {
  if (prefersReducedMotion()) return 0;
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--duration-${name}`));
  return Number.isFinite(value) ? value : FALLBACK_MS[name];
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Entrances: fast start, gentle settle (matches --ease-out closely). */
export const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Moves between persistent states, like the map camera (matches --ease-in-out). */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Style for an element with data-reveal: start its entrance this many ms after the slide appears. */
export const revealDelay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;
