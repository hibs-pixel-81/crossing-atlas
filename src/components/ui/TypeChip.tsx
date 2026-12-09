import type { MarkerKind } from "@/lib/marker-shapes";
import { CrossingMarker } from "./CrossingMarker";
import { Icon } from "./Icon";

type TypeChipProps = {
  kind: MarkerKind;
  label: string;
  selected: boolean;
  onToggle: () => void;
};

/**
 * A selectable filter pill (Figma: Chip/*): 40px tall, 14px to the content
 * (13px padding + 1px border), #E5DBCB outline. Selecting it fades the colors
 * and grows a checkmark in from the left.
 */
export function TypeChip({ kind, label, selected, onToggle }: TypeChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={[
        "press inline-flex h-10 items-center gap-2 rounded-pill border px-[13px] text-chip transition-state",
        selected
          ? "border-accent-default bg-surface-sunken text-text-primary"
          : "border-border-control bg-transparent text-text-secondary hover:bg-surface-sunken",
      ].join(" ")}
    >
      {/* Collapsed to zero width (and its gap cancelled) until selected. */}
      <span
        className={[
          "grid shrink-0 place-items-center overflow-hidden text-accent-default transition-state",
          selected ? "w-3.5 opacity-100" : "-mr-2 w-0 opacity-0",
        ].join(" ")}
      >
        <Icon name="check" size={14} />
      </span>
      <CrossingMarker kind={kind} />
      {label}
    </button>
  );
}
