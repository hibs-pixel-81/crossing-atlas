import Image from "next/image";
import type { AnimalGroup } from "@/lib/animal-groups";

/**
 * One animal group on "Why They're Built" (Figma: Animal Group Card).
 * 312 × 455 cream plate, 18.2px radius, 39/26 padding, two-layer shadow. Title and text at the
 * top; the illustration sits at the bottom, over a large italic species count.
 */
export function AnimalGroupCard({ group }: { group: AnimalGroup }) {
  const { slug, title, description, count, image } = group;
  return (
    <li className="relative flex h-[455px] w-[312px] shrink-0 flex-col items-center justify-between rounded-[18.2px] bg-surface-page px-[26px] py-[39px] text-center shadow-[0_2.6px_7.8px_2.6px_rgb(0_0_0/0.15),0_1.3px_2.6px_rgb(0_0_0/0.3)]">
      <div className="flex flex-col gap-[13px]">
        <h3 className="font-display text-[26px] leading-[28.6px] text-[#141414] capitalize">{title}</h3>
        <p className="text-[14.3px] leading-none text-[#49454f]">{description}</p>
      </div>
      <p
        aria-label={`${count} species`}
        className="absolute inset-x-0 top-[173px] font-display text-[166.4px] leading-none font-light text-[#cfb893] italic"
      >
        {count}
      </p>
      <Image
        src={`/images/animals/${slug}.png`}
        alt=""
        width={image.width}
        height={image.height}
        className={`relative ${image.fit === "contain" ? "object-contain" : ""}`}
      />
    </li>
  );
}
