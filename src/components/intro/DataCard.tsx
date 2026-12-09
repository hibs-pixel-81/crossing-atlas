import { revealDelay } from "@/lib/motion";
import { CountUp } from "./CountUp";

/** Cards appear in reading order; each figure counts up as its card arrives. */
const STAGGER_MS = 120;
const CARD_START_MS = 150;
const COUNT_AFTER_MS = 100;

type DataCardProps = {
  number: string;
  title: string;
  body: string;
  /** Position in the grid, for the staggered entrance. */
  index: number;
};

/**
 * One outcome on Proof It Works (Figma: Data Card, 81:21818).
 * Sage-50 plate, 17px radius, 25px padding, two-layer drop shadow; a 64px display
 * number over a 16px medium title and 16px book body, 10px apart.
 */
export function DataCard({ number, title, body, index }: DataCardProps) {
  const delay = CARD_START_MS + index * STAGGER_MS;
  return (
    <li
      data-reveal="card"
      style={revealDelay(delay)}
      className="flex flex-col gap-2.5 rounded-data-card bg-surface-sunken p-6.25 text-text-primary shadow-panel"
    >
      <p className="font-display text-figure">
        <CountUp value={number} delay={delay + COUNT_AFTER_MS} />
      </p>
      <h3 className="text-card-body font-medium">{title}</h3>
      <p className="text-card-body">{body}</p>
    </li>
  );
}
