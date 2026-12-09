import { Icon, type IconName } from "../ui/Icon";

type MapControlsProps = { onZoomIn: () => void; onZoomOut: () => void; onReset: () => void };

/** Figma: Map Controls (zoom in, zoom out, reset to world view). */
export function MapControls({ onZoomIn, onZoomOut, onReset }: MapControlsProps) {
  const buttons: { icon: IconName; label: string; onClick: () => void }[] = [
    { icon: "plus", label: "Zoom in", onClick: onZoomIn },
    { icon: "minus", label: "Zoom out", onClick: onZoomOut },
    { icon: "reset", label: "Reset to world view", onClick: onReset },
  ];
  return (
    <div className="flex w-16 flex-col items-center gap-1 rounded-pill bg-surface-page p-2 shadow-float">
      {buttons.map((b) => (
        <button
          key={b.icon}
          type="button"
          onClick={b.onClick}
          aria-label={b.label}
          title={b.label}
          className="press grid size-12 place-items-center rounded-pill text-text-primary transition-state hover:bg-surface-sunken"
        >
          <Icon name={b.icon} />
        </button>
      ))}
    </div>
  );
}
