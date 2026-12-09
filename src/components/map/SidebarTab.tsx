import { CrossingMarker } from "../ui/CrossingMarker";
import { Icon } from "../ui/Icon";

type SidebarTabProps = { count: number; onOpen: () => void };

/** Figma: Sidebar-Collapsed. Sticks to the map's left edge and reopens the panel. */
export function SidebarTab({ count, onOpen }: SidebarTabProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open featured crossings (${count})`}
      className="flex w-[52px] flex-col items-center gap-3.5 rounded-r-tab bg-surface-page px-3 py-5 text-text-primary shadow-panel animate-enter-left transition-state press hover:bg-surface-sunken"
    >
      <Icon name="chevronRight" />
      <CrossingMarker kind="featured" />
      <span className="text-label font-medium [writing-mode:vertical-rl]">
        Featured crossings · {count}
      </span>
    </button>
  );
}
