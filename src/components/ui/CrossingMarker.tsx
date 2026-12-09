import { FEATURED_RING_VAR, markerColorVar, markerSvg, type MarkerKind } from "@/lib/marker-shapes";

type CrossingMarkerProps = { kind: MarkerKind; className?: string };

/**
 * The map marker for a crossing type, drawn inline (chips, legend, sidebar tab).
 * Colors come from the crossing tokens in globals.css.
 */
export function CrossingMarker({ kind, className }: CrossingMarkerProps) {
  const svg = markerSvg(kind, {
    fill: `var(${markerColorVar(kind)})`,
    ring: `var(${FEATURED_RING_VAR})`,
  });
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${className ?? ""}`}
      // The markup is a static constant from marker-shapes.ts, never user input.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
