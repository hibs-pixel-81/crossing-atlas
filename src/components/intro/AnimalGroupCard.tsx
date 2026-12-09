import Image from "next/image";
import type { AnimalGroup } from "@/lib/animal-groups";
import { revealDelay } from "@/lib/motion";

/** Cards enter one after another; each drawing rises once its card is in. */
const STAGGER_MS = 70;
const CARD_START_MS = 250;
const DRAWING_AFTER_MS = 150;

/**
 * One animal group on "Why They're Built" (Figma: Animal Group Card).
 * 312 × 455 cream plate, 18.2px radius, 39/26 padding, two-layer shadow. Title and text at the
 * top; the illustration sits at the bottom, over a large italic species count.
 */
export function AnimalGroupCard({ group, index }: { group: AnimalGroup; index: number }) {
  const cardDelay = CARD_START_MS + index * STAGGER_MS;
  const { slug, title, description, count, image } = group;
  return (
    <li
      data-reveal="card"
      style={revealDelay(cardDelay)}
      className="relative flex h-[455px] w-[312px] shrink-0 flex-col items-center justify-between rounded-animal-card bg-surface-page px-6.5 py-9.75 text-center shadow-animal-card"
    >
      <div className="flex flex-col gap-3.25">
        <h3 className="font-display text-card-title text-text-card-title capitalize">{title}</h3>
        <p className="text-caption text-text-muted">{description}</p>
      </div>
      <p
        aria-label={`${count} species`}
        className="absolute inset-x-0 top-[173px] font-display text-numeral font-light text-text-numeral italic"
      >
        {count}
      </p>
      <Image
        data-reveal="illustration"
        style={revealDelay(cardDelay + DRAWING_AFTER_MS)}
        src={`/images/animals/${slug}.png`}
        alt=""
        width={image.width}
        height={image.height}
        className={`relative ${image.fit === "contain" ? "object-contain" : ""}`}
      />
    </li>
  );
}
