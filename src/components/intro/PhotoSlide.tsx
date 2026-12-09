import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { revealDelay } from "@/lib/motion";

export type SlidePhoto = {
  /** Cropped to the Figma frame (1460 × 1020) so object-cover shows the same framing. */
  src: string;
  alt: string;
  /** e.g. "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons" */
  credit: string;
};

/**
 * Scrim over the bottom of the photo (Figma: Scrim instance in each slide frame).
 * `height` is the instance's share of the 1020px frame; `fill` is its gradient, already
 * multiplied by the fill opacity and converted to CSS for a 1460px-wide frame.
 */
export type SlideScrim = {
  height: string;
  fill: string;
  /** Progressive blur: none above `start` (share of the scrim's height), `max` at the bottom edge. */
  blur: { start: string; max: string };
  /** Optional: the fill fades in from 0% at the top edge to full over this share of the scrim's height. */
  fadeIn?: string;
};

type PhotoSlideProps = {
  /** Null until a photo is chosen; a near-black ground stands in. */
  photo: SlidePhoto | null;
  scrim: SlideScrim;
  /**
   * How the photo enters the first time the slide is on screen: "photo" fades up from a
   * slight zoom (Start Here's photographic reveal); "image" only fades in (the map image).
   */
  reveal?: "photo" | "image";
  children: ReactNode;
};

/** A full-bleed photo slide with text over a blurred bottom scrim (Figma: Photos section). */
export function PhotoSlide({ photo, scrim, reveal = "photo", children }: PhotoSlideProps) {
  return (
    <div className="relative flex h-full flex-col justify-end bg-surface-photo text-text-inverse">
      {photo && (
        <div data-reveal={reveal} className="absolute inset-0">
          <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="object-cover" />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-(--scrim-height)"
        style={
          {
            "--scrim-height": scrim.height,
            "--scrim-blur": scrim.blur.max,
            "--scrim-blur-start": scrim.blur.start,
          } as CSSProperties
        }
      >
        <div className="scrim-blur absolute inset-0" />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: scrim.fill,
            maskImage: scrim.fadeIn ? `linear-gradient(to bottom, transparent, #000 ${scrim.fadeIn})` : undefined,
          }}
        />
      </div>
      {photo && (
        <p data-reveal="fade" style={revealDelay(400)} className="absolute top-9 right-9 text-eyebrow text-text-inverse/90 italic">{photo.credit}</p>
      )}
      {/* Each slide sets its own text widths, from its Figma frame. */}
      <div className="relative flex flex-col gap-8 px-gutter pb-[150px]">{children}</div>
    </div>
  );
}
