type DataCardProps = {
  number: string;
  title: string;
  body: string;
};

/**
 * One outcome on Proof It Works (Figma: Data Card, 81:21818).
 * Sage-50 plate, 17px radius, 25px padding, two-layer drop shadow; a 64px display
 * number over a 16px medium title and 16px book body, 10px apart.
 */
export function DataCard({ number, title, body }: DataCardProps) {
  return (
    <li className="flex flex-col gap-2.5 rounded-data-card bg-surface-sunken p-6.25 text-text-primary shadow-panel">
      <p className="font-display text-figure">{number}</p>
      <h3 className="text-card-body font-medium">{title}</h3>
      <p className="text-card-body">{body}</p>
    </li>
  );
}
