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
    <li className="flex flex-col gap-2.5 rounded-[17px] bg-surface-sunken p-[25px] text-text-primary shadow-[0_2px_6px_2px_rgb(0_0_0/0.15),0_1px_2px_rgb(0_0_0/0.3)]">
      <p className="font-display text-[64px] leading-none">{number}</p>
      <h3 className="text-[16px] leading-[1.1] font-medium tracking-[0.1px]">{title}</h3>
      <p className="text-[16px] leading-[1.1] tracking-[0.1px]">{body}</p>
    </li>
  );
}
