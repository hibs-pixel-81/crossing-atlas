"use client";

import { useEffect, useRef, useState } from "react";
import { durationMs, easeOut } from "@/lib/motion";

type CountUpProps = {
  /** The figure as written, e.g. "2,400", "80%+", "$15M" or "~100": the digits count, the rest stays put. */
  value: string;
  /** Wait this long (ms) after the number is on screen before counting. */
  delay?: number;
};

const NUMBER = /^(\D*)([\d,]+)(.*)$/;

/**
 * Counts a statistic up from zero when its slide plays its entrance (see IntroSlides).
 * The final figure reserves the width, so the line around it never reflows, and
 * screen readers get only the final figure. Reduced motion shows it at once.
 */
export function CountUp({ value, delay = 0 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    const match = NUMBER.exec(value);
    if (!el || !match) return;
    const [, prefix, digits, suffix] = match;
    const target = Number(digits.replaceAll(",", ""));
    const grouped = digits.includes(",");
    const format = (n: number) => `${prefix}${grouped ? n.toLocaleString("en-US") : n}${suffix}`;

    let frame = 0;
    let timer = 0;
    const count = () => {
      const duration = durationMs("count");
      if (duration === 0) return setShown(value);
      setShown(format(0));
      timer = window.setTimeout(() => {
        const begin = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - begin) / duration);
          setShown(format(Math.round(target * easeOut(t))));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      }, delay);
    };

    // Count when the slide plays its entrance (it gains data-inview), so the number
    // starts with the rest of the slide. Until then it waits at zero, hidden by that entrance.
    const slide = el.closest("[data-slide]");
    let watcher: MutationObserver | undefined;
    if (slide?.hasAttribute("data-inview")) count();
    else if (slide && durationMs("count") > 0) {
      setShown(format(0));
      watcher = new MutationObserver(() => {
        if (!slide.hasAttribute("data-inview")) return;
        watcher?.disconnect();
        count();
      });
      watcher.observe(slide, { attributes: true, attributeFilter: ["data-inview"] });
    }
    return () => {
      watcher?.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [value, delay]);

  return (
    <span ref={ref} className="inline-grid">
      <span className="sr-only">{value}</span>
      {/* Both copies share one grid cell: the invisible final figure holds the width. */}
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {value}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 text-left">
        {shown}
      </span>
    </span>
  );
}
