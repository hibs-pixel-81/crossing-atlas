// Crossing Atlas is designed for desktop only (1440 wide, usable down to 1024).
// Below Tailwind's `lg` breakpoint (1024px) this notice appears above the page.
// Pure CSS: no JavaScript, so it shows even before the page hydrates.

export const MIN_VIEWPORT_WIDTH = 1024;

export function ViewportNotice() {
  return (
    <div
      role="note"
      className="border-b border-border-default bg-surface-sunken px-4 py-3 text-center text-label text-text-primary lg:hidden"
    >
      This experience is best viewed in a browser at least{" "}
      {MIN_VIEWPORT_WIDTH.toLocaleString("en-US")} pixels wide.
    </div>
  );
}
