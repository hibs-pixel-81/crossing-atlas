"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { MAP_PATH, SECTIONS, type SectionId } from "@/lib/site";
import { ButtonLink } from "./ui/Button";

type Active = SectionId | "explore" | null;

type SiteHeaderProps = {
  /** Figma: Menu, Layout=Full (intro) | Compact (map). */
  layout: "full" | "compact";
  active: Active;
  /** Called when a section tab is chosen on the intro page (smooth scroll there). */
  onNavigate?: (id: SectionId) => void;
};

/** Figma tab: 48px tall, 16px side padding, label 14/20 with 0.1px tracking. */
function TabLink({
  href,
  label,
  current,
  onClick,
}: {
  href: string;
  label: string;
  current: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className={[
        "relative flex h-12 items-center px-4 text-label font-medium tracking-slight whitespace-nowrap transition-state",
        current ? "text-accent-default" : "text-text-primary hover:text-accent-default",
      ].join(" ")}
    >
      {label}
    </Link>
  );
}

/**
 * One active bar for the whole nav that glides to the current tab.
 * Figma: 3px tall, inset 2px from the label (18px from the tab's edges), flush with the bottom.
 */
function useIndicator(active: Active) {
  const navRef = useRef<HTMLElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  // The first placement (and any resize, e.g. when the fonts load) jumps; only tab changes glide.
  const [glide, setGlide] = useState(false);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const place = () => {
      const tab = nav.querySelector<HTMLElement>('[aria-current="page"]');
      setBar(tab ? { left: tab.offsetLeft + 18, width: tab.offsetWidth - 36 } : null);
    };
    place();
    let frame = requestAnimationFrame(() => setGlide(true));
    // Observing reports the current size once; only a real change after that re-places the bar.
    let size = nav.offsetWidth;
    let live = true;
    const jumpTo = () => {
      if (!live) return;
      setGlide(false);
      place();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setGlide(true));
    };
    const observer = new ResizeObserver(() => {
      if (nav.offsetWidth === size) return;
      size = nav.offsetWidth;
      jumpTo();
    });
    observer.observe(nav);
    // Tab widths change when the web fonts arrive.
    if (document.fonts.status !== "loaded") void document.fonts.ready.then(jumpTo);
    return () => {
      live = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [active]);

  return { navRef, bar, glide };
}

export function SiteHeader({ layout, active, onNavigate }: SiteHeaderProps) {
  const full = layout === "full";
  const sectionHref = (id: SectionId) => (full ? `#${id}` : `/#${id}`);
  const { navRef, bar, glide } = useIndicator(active);

  return (
    <header
      className={[
        "relative z-30 flex shrink-0 items-end bg-surface-page px-10 shadow-panel",
        full ? "h-header" : "h-header-compact",
      ].join(" ")}
    >
      {/* Figma logo frame: 203px wide including 50px right padding. */}
      <Link
        href="/"
        className={[
          "w-[203px] shrink-0 self-center pr-[50px] font-display font-bold text-text-primary",
          full ? "flex flex-col items-end text-logo" : "text-button",
        ].join(" ")}
      >
        {full ? (
          <>
            <span>Crossing</span>
            <span>Atlas</span>
          </>
        ) : (
          "Crossing Atlas"
        )}
      </Link>

      {/* Tabs sit on the header's bottom edge, 80px apart. */}
      <nav ref={navRef} aria-label="Sections" className="relative flex flex-1 gap-20">
        {SECTIONS.map((s) => (
          <TabLink
            key={s.id}
            href={sectionHref(s.id)}
            label={s.label}
            current={active === s.id}
            onClick={onNavigate ? () => onNavigate(s.id) : undefined}
          />
        ))}
        {!full && <TabLink href={MAP_PATH} label="Explore The Atlas" current={active === "explore"} />}
        <span
          aria-hidden="true"
          className={[
            "absolute bottom-0 left-0 h-[3px] rounded-t-full bg-accent-default",
            glide ? "transition-[translate,width,opacity] duration-(--duration-indicator) ease-in-out" : "",
            bar ? "opacity-100" : "opacity-0",
          ].join(" ")}
          style={bar ? { width: bar.width, translate: `${bar.left}px 0` } : undefined}
        />
      </nav>

      {full && (
        <ButtonLink href={MAP_PATH} variant="green" className="mb-[18px] w-[208px] shrink-0">
          Explore the Atlas
        </ButtonLink>
      )}
    </header>
  );
}
