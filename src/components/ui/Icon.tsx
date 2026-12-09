// Interface icons. Paths are from Google's Material Symbols (Apache License 2.0),
// the set the Figma components use, drawn on a 24×24 grid.

const PATHS = {
  menu: "M3 18v-2h18v2H3Zm0-5v-2h18v2H3Zm0-5V6h18v2H3Z",
  close:
    "M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19Z",
  search:
    "m19.6 21-6.3-6.3q-.75.6-1.73.95T9.5 16q-2.73 0-4.61-1.89T3 9.5q0-2.73 1.89-4.61T9.5 3q2.73 0 4.61 1.89T16 9.5q0 1.1-.35 2.08T14.7 13.3l6.3 6.3-1.4 1.4ZM9.5 14q1.88 0 3.19-1.31T14 9.5q0-1.88-1.31-3.19T9.5 5Q7.63 5 6.31 6.31T5 9.5q0 1.88 1.31 3.19T9.5 14Z",
  pin: "M12 12q.83 0 1.41-.59T14 10q0-.83-.59-1.41T12 8q-.83 0-1.41.59T10 10q0 .83.59 1.41T12 12Zm0 7.35q3.05-2.8 4.53-5.09T18 10.2q0-2.73-1.74-4.46T12 4Q9.48 4 7.74 5.74T6 10.2q0 1.78 1.48 4.07T12 19.35ZM12 22q-4.03-3.43-6.01-6.36T4 10.2q0-3.75 2.41-5.98T12 2q3.18 0 5.59 2.22T20 10.2q0 2.5-1.99 5.44T12 22Z",
  chevronLeft: "M14 18 8 12l6-6 1.4 1.4-4.6 4.6 4.6 4.6L14 18Z",
  chevronRight: "M12.6 12 8 7.4 9.4 6l6 6-6 6L8 16.6l4.6-4.6Z",
  chevronDown: "m12 15.4-6-6L7.4 8l4.6 4.6L16.6 8 18 9.4l-6 6Z",
  plus: "M11 13H5v-2h6V5h2v6h6v2h-6v6h-2v-6Z",
  check: "M9.55 18 3.85 12.3l1.43-1.43 4.27 4.28 9.18-9.18 1.42 1.43L9.55 18Z",
  minus: "M5 13v-2h14v2H5Z",
  reset:
    "M12 22q-1.88 0-3.51-.71t-2.85-1.93q-1.22-1.22-1.93-2.85T3 13h2q0 2.93 2.04 4.96T12 20q2.93 0 4.96-2.04T19 13q0-2.93-2.04-4.96T12 6h-.15l1.55 1.55L12 9 8 5l4-4 1.4 1.45L11.85 4H12q1.88 0 3.51.71t2.85 1.93q1.22 1.22 1.93 2.85T21 13q0 1.88-.71 3.51t-1.93 2.85q-1.22 1.22-2.85 1.93T12 22Z",
} as const;

export type IconName = keyof typeof PATHS;

type IconProps = { name: IconName; size?: number; className?: string };

/** Decorative by default: the control that holds it carries the accessible name. */
export function Icon({ name, size = 24, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
