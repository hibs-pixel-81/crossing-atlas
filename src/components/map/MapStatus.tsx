import { Button } from "../ui/Button";

type MapStatusProps =
  | { state: "loading"; count: number }
  | { state: "error"; onRetry: () => void };

/**
 * One card for the map's two non-ready states, centered over the map area.
 * Loading shows shimmering placeholder lines; error explains and offers a retry.
 */
export function MapStatus(props: MapStatusProps) {
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-surface-sunken">
      <div
        role={props.state === "error" ? "alert" : "status"}
        className="flex max-w-sm animate-fade-in flex-col items-center gap-5 rounded-card bg-surface-page px-8 py-6 text-center shadow-float"
      >
        {props.state === "loading" ? (
          <>
            {/* Placeholder lines with a moving sheen. */}
            <span aria-hidden="true" className="flex w-56 flex-col gap-2">
              {["w-full", "w-4/5", "w-3/5"].map((width) => (
                <span
                  key={width}
                  className={`${width} h-3 animate-shimmer rounded-full bg-linear-to-r from-surface-sunken via-surface-raised to-surface-sunken bg-size-[200%_100%]`}
                />
              ))}
            </span>
            <p className="text-body">Drawing {props.count.toLocaleString("en-US")} crossings…</p>
          </>
        ) : (
          <>
            <p className="text-body">The map couldn&apos;t load. Check your connection and try again.</p>
            <Button variant="green" onClick={props.onRetry}>
              Try again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
