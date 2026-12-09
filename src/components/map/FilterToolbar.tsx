"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { CONTINENTS, matchContinent, type Continent } from "@/lib/continents";
import { MAP_TYPES, TYPE_LABELS, type MapType } from "@/lib/crossing-types";
import { Icon } from "../ui/Icon";
import { TypeChip } from "../ui/TypeChip";

type FilterToolbarProps = {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  selectedTypes: ReadonlySet<MapType>;
  onToggleType: (type: MapType) => void;
  continent: Continent | null;
  onContinentChange: (continent: Continent | null) => void;
  /** The side panel is open, so less of the map is free. */
  narrow?: boolean;
};

const FLOAT = "rounded-toolbar bg-surface-page shadow-float";

// Widest the toolbar may be, from the map's width (it is a size container): 35px each side,
// or, beside the open side panel, the panel plus 59px.
const MAX_WIDE = "max-w-[calc(100cqw-70px)]";
const MAX_NARROW = "max-w-[calc(100cqw-var(--spacing-panel)-59px)]";

/**
 * Figma: Filter-Collapsed (☰ + Filter) and Filter-Expand (search + type chips).
 * One pill shell holds both states and morphs its width between them, growing
 * leftward from its right edge; the new contents fade in once it is mostly there.
 */
const CONTENT_IN = "animate-fade-in [animation-delay:calc(var(--duration-state)*0.6)]";
export function FilterToolbar({
  expanded,
  onExpandedChange,
  selectedTypes,
  onToggleType,
  continent,
  onContinentChange,
  narrow = false,
}: FilterToolbarProps) {
  const listId = useId();
  const [query, setQuery] = useState(continent ?? "");
  const [notFound, setNotFound] = useState(false);

  // The shell follows the content's measured width, so the change animates.
  const contentRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const observer = new ResizeObserver(() => setWidth(content.offsetWidth));
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!query.trim()) {
      setNotFound(false);
      onContinentChange(null);
      return;
    }
    const match = matchContinent(query);
    setNotFound(!match);
    if (match) {
      setQuery(match);
      onContinentChange(match);
    }
  }

  return (
    <div className="relative">
      <div
        className={`${FLOAT} flex h-[76px] justify-end overflow-hidden transition-[width] duration-(--duration-enter) ease-enter`}
        style={{ width }}
      >
        <div ref={contentRef} className={`flex h-full w-max shrink-0 items-center ${narrow ? MAX_NARROW : MAX_WIDE}`}>
          {expanded ? (
            <div role="search" aria-label="Filter crossings" className={`flex h-full min-w-0 items-center px-[15px] ${CONTENT_IN}`}>
              <button
                type="button"
                onClick={() => onExpandedChange(false)}
                aria-label="Close filters"
                aria-expanded
                className="press grid size-12 shrink-0 place-items-center rounded-pill text-text-primary transition-state hover:bg-surface-sunken"
              >
                <Icon name="close" />
              </button>

              {/* The search field gives up width first when the side panel narrows the map. */}
              <form onSubmit={submit} className="relative w-[360px] min-w-[180px] shrink">
                <label htmlFor={`${listId}-input`} className="sr-only">
                  Search by continent
                </label>
                <input
                  id={`${listId}-input`}
                  list={listId}
                  value={query}
                  onChange={(e) => {
                    const value = e.target.value;
                    setQuery(value);
                    setNotFound(false);
                    // Picking a suggestion from the list applies it right away.
                    const exact = CONTINENTS.find((c) => c.toLowerCase() === value.trim().toLowerCase());
                    if (exact) onContinentChange(exact);
                    if (!value.trim()) onContinentChange(null);
                  }}
                  placeholder="Search by Continent"
                  autoComplete="off"
                  aria-invalid={notFound}
                  aria-describedby={notFound ? `${listId}-error` : undefined}
                  className="h-14 w-full rounded-pill border border-border-control bg-surface-raised pr-14 pl-6 text-lead transition-state placeholder:font-light placeholder:text-text-placeholder focus:border-accent-default"
                />
                <datalist id={listId}>
                  {CONTINENTS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <button
                  type="submit"
                  aria-label="Search"
                  className="press absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-pill text-text-primary transition-state hover:bg-surface-sunken"
                >
                  <Icon name="search" />
                </button>
              </form>

              <fieldset className="flex shrink-0 items-center gap-3 px-5">
                <legend className="sr-only">Filter by crossing type</legend>
                {MAP_TYPES.map((type) => (
                  <TypeChip
                    key={type}
                    kind={type}
                    label={TYPE_LABELS[type]}
                    selected={selectedTypes.has(type)}
                    onToggle={() => onToggleType(type)}
                  />
                ))}
              </fieldset>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onExpandedChange(true)}
              aria-expanded={false}
              className={`press flex h-full items-center px-[15px] text-text-primary transition-state hover:bg-surface-raised ${CONTENT_IN}`}
            >
              <span className="grid size-12 place-items-center">
                <Icon name="menu" />
              </span>
              <span className="flex items-center gap-2 px-2.5 text-lead text-accent-default">
                <Icon name="pin" />
                Filter
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Outside the shell, which clips its content while it morphs. */}
      {expanded && notFound && (
        <p
          id={`${listId}-error`}
          role="alert"
          className="absolute top-full left-[78px] mt-2 animate-fade-in rounded-card bg-surface-page px-3 py-1 text-chip text-text-secondary shadow-float"
        >
          Try a continent: {CONTINENTS.join(", ")}.
        </p>
      )}
    </div>
  );
}
