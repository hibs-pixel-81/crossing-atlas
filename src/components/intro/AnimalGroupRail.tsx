"use client";

import { useRef, type ReactNode } from "react";
import { revealDelay } from "@/lib/motion";

/** Scroll distance (px) over which the text fades out once the cards start moving left. */
const FADE_DISTANCE = 160;

type AnimalGroupRailProps = {
  /** The body text left of the cards; it fades out as the cards scroll over it. */
  text: ReactNode;
  /** The cards, as <li> elements. */
  children: ReactNode;
};

/**
 * The Why slide's card row. It spans the slide edge to edge, with the first card starting
 * right of the text, so scrolled cards travel across the text to the left edge.
 */
export function AnimalGroupRail({ text, children }: AnimalGroupRailProps) {
  const textRef = useRef<HTMLDivElement>(null);

  function handleScroll(event: React.UIEvent<HTMLUListElement>) {
    const opacity = Math.max(0, 1 - event.currentTarget.scrollLeft / FADE_DISTANCE);
    if (textRef.current) textRef.current.style.opacity = String(opacity);
  }

  return (
    <>
      <div ref={textRef} data-reveal="fade" style={revealDelay(150)} className="absolute top-[69%] left-gutter max-w-[522px]">
        {text}
      </div>
      <ul
        aria-label="Animal groups crossings were built for"
        onScroll={handleScroll}
        className="absolute inset-x-0 top-[39.8%] flex gap-[35px] overflow-x-auto overscroll-x-contain pt-1 pr-gutter pb-4 pl-[622px] [scrollbar-width:none]"
      >
        {children}
      </ul>
    </>
  );
}
