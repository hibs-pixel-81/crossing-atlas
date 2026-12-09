"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { SectionId } from "@/lib/site";
import { SiteHeader } from "../SiteHeader";
import { revealDelay } from "@/lib/motion";
import { Icon } from "../ui/Icon";

export type Slide = {
  /** DOM id; the first slide of each section uses the section's id so nav links land on it. */
  id: string;
  section: SectionId;
  content: ReactNode;
};

/**
 * Full-screen slides under the header. Scrolling moves exactly one slide
 * (scroll snapping with snap-stop), the header tab follows the visible slide,
 * and the arrow at the bottom moves to the next one.
 */
export function IntroSlides({ slides }: { slides: Slide[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SectionId>(slides[0].section);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // Plays the slide's entrance (globals.css, data-reveal); once only.
            entry.target.setAttribute("data-inview", "");
            const slide = slides.find((s) => s.id === entry.target.id);
            if (slide) setActive(slide.section);
          }
        }
      },
      { root: scroller, threshold: 0.6 },
    );
    for (const el of scroller.querySelectorAll("[data-slide]")) observer.observe(el);
    return () => observer.disconnect();
  }, [slides]);

  const goTo = (index: number) => {
    document.getElementById(slides[index].id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader layout="full" active={active} />
      <main
        ref={scrollerRef}
        className="flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain motion-safe:scroll-smooth"
      >
        {slides.map((slide, i) => (
          <section
            key={slide.id}
            id={slide.id}
            data-slide
            // The first slide plays its entrance straight from the server HTML.
            data-inview={i === 0 ? "" : undefined}
            className="relative h-full snap-start snap-always overflow-hidden"
          >
            {slide.content}
            {i < slides.length - 1 && (
              <button
                type="button"
                onClick={() => goTo(i + 1)}
                aria-label="Next section"
                data-reveal="rise"
                style={revealDelay(600)}
                className="absolute bottom-10 left-1/2 z-10 grid size-12 -translate-x-1/2 place-items-center rounded-pill text-text-inverse transition-state press hover:bg-white/15"
              >
                <Icon name="chevronDown" size={36} />
              </button>
            )}
          </section>
        ))}
      </main>
    </div>
  );
}
