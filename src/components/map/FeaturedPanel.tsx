import Image from "next/image";
import { TYPE_LABELS } from "@/lib/crossing-types";
import { NOT_DOCUMENTED, type FeaturedCrossing } from "@/lib/featured";
import { Button } from "../ui/Button";
import { CrossingMarker } from "../ui/CrossingMarker";
import { Icon } from "../ui/Icon";

type FeaturedPanelProps = {
  crossing: FeaturedCrossing;
  position: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
};

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <dt className="text-eyebrow text-text-secondary uppercase">{label}</dt>
      <dd className="truncate text-data text-text-secondary">{value}</dd>
    </div>
  );
}

function Section({ title, body }: { title: string; body: string | null }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-section">{title}</h3>
      <p className="text-body text-text-secondary">{body ?? NOT_DOCUMENTED}</p>
    </section>
  );
}

/** Figma: Featured-Crossing-Card, the side panel for every featured crossing. */
export function FeaturedPanel({ crossing, position, total, onPrev, onNext, onClose }: FeaturedPanelProps) {
  const { photo } = crossing;
  const credit = photo ? `${photo.author}, ${photo.license}` : NOT_DOCUMENTED;

  return (
    <aside
      aria-label="Featured crossing"
      className="flex h-full w-panel animate-panel-in flex-col gap-8 overflow-x-hidden overflow-y-auto rounded-br-panel bg-surface-page px-[30px] pt-9 pb-5 shadow-panel"
    >
      <nav aria-label="Featured crossings" className="flex items-center justify-between text-label">
        <button type="button" onClick={onPrev} className="flex items-center gap-1 transition-state hover:text-accent-default">
          <Icon name="chevronLeft" size={18} />
          Prev
        </button>
        <span className="text-chip text-text-secondary" aria-live="polite">
          {position} of {total}
        </span>
        <button type="button" onClick={onNext} className="flex items-center gap-1 transition-state hover:text-accent-default">
          Next
          <Icon name="chevronRight" size={18} />
        </button>
      </nav>

      <h2 className="font-display text-heading">Crossings in {crossing.continent}</h2>

      {/* Keyed so each new crossing fades in (Prev / Next, map clicks, filters). */}
      <article key={crossing.id} className="flex animate-fade-in flex-col gap-8">
        <div className="overflow-hidden rounded-tab bg-surface-sunken">
          <div className="relative h-[256px] bg-forest-700">
            {photo && (
              <Image
                src={photo.src}
                alt=""
                fill
                sizes="490px"
                className="animate-image-in object-cover"
                style={{ objectPosition: photo.position }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/10 to-transparent" />
            <span className="absolute top-4 left-5 flex items-center gap-2 rounded-pill bg-surface-chip/90 px-3 py-1 text-label text-text-primary">
              <CrossingMarker kind="featured" />
              Featured
            </span>
            {!crossing.inOsm && (
              <span className="absolute top-4 right-5 rounded-pill bg-surface-chip/90 px-3 py-1 text-chip text-text-secondary">
                Not yet in OpenStreetMap
              </span>
            )}
            <div className="absolute inset-x-5 bottom-5 flex flex-col gap-2 text-text-inverse">
              <h3 className="font-display text-title font-bold">{crossing.name}</h3>
              <p className="flex items-center gap-2 text-label">
                <Icon name="pin" size={18} className="shrink-0" />
                {crossing.place}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-[1fr_1.4fr_1.6fr] gap-4 px-5 py-4">
            <Meta label="Type" value={TYPE_LABELS[crossing.type]} />
            <Meta label="Year opened" value={crossing.yearOpened ?? NOT_DOCUMENTED} />
            <Meta label="Photo credit" value={credit} />
          </dl>
        </div>

        <Section title="Why It Was Built" body={crossing.whyBuilt} />
        <Section title="Impact So Far" body={crossing.impact} />

        {crossing.facts.map((fact) => (
          <aside key={fact.text} className="flex flex-col gap-2 rounded-card bg-surface-sunken px-4 py-4">
            <p className="text-eyebrow text-text-secondary uppercase">Interesting fact</p>
            <p className="text-label">
              {fact.text}{" "}
              <a
                href={fact.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-accent-default underline underline-offset-2 transition-state hover:text-text-primary"
              >
                Source
              </a>
            </p>
          </aside>
        ))}

        {crossing.sources.length > 0 && (
          <section className="flex flex-col gap-2">
            <h3 className="text-eyebrow text-text-secondary uppercase">Read more</h3>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-label">
              {crossing.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="text-accent-default underline underline-offset-2 transition-state hover:text-text-primary">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      <div className="mt-auto flex justify-end pt-2">
        <Button variant="green" onClick={onClose}>
          Back to the Atlas
        </Button>
      </div>
    </aside>
  );
}
