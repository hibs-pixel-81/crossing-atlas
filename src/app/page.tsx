import { CountUp } from "@/components/intro/CountUp";
import { AnimalGroupCard } from "@/components/intro/AnimalGroupCard";
import { AnimalGroupRail } from "@/components/intro/AnimalGroupRail";
import { DataCard } from "@/components/intro/DataCard";
import { IntroSlides, type Slide } from "@/components/intro/IntroSlides";
import { PhotoSlide, type SlidePhoto, type SlideScrim } from "@/components/intro/PhotoSlide";
import { ANIMAL_GROUPS } from "@/lib/animal-groups";
import { revealDelay } from "@/lib/motion";
import { FEATURED_COUNT, MAPPED_CROSSINGS } from "@/lib/site";

/** Species named as targets across 340 documented crossings (Saving Nature database; see the site copy). */
const SPECIES_COUNT = 135;

/**
 * Hero photos and scrims, from the Figma "Photos" section (68:21324). Each image file is
 * cut to that slide's Figma crop. A photo stays null until one is chosen.
 */
const PHOTOS: Record<"reindeer" | "road" | "numbers", SlidePhoto | null> = {
  // https://commons.wikimedia.org/wiki/File:Reindeer_on_road_950_south_of_K%C3%A4yl%C3%A4_village,_Kuusamo_(Finland).jpg
  // Colour-graded to match the Figma image adjustments (warmer, brighter, lower contrast).
  reindeer: {
    src: "/images/intro/reindeer-kuusamo-graded.jpg",
    alt: "A herd of reindeer walking along a two-lane road in Kuusamo, Finland",
    credit: "Photo: Heather Sunderland, CC BY 2.0, via Wikimedia Commons",
  },
  // https://worldrainforests.com/08-deforestation.html (Mongabay). Not on Commons; license to be confirmed.
  road: {
    src: "/images/intro/bolivia-road-clearing.jpg",
    alt: "Aerial view of a dirt road with cleared forest on one side and intact rainforest on the other, Bolivia",
    credit: "Photo: Rhett A. Butler, Mongabay",
  },
  // A screenshot of this site's own map.
  numbers: {
    src: "/images/intro/numbers-map-europe.jpg",
    alt: "The Crossing Atlas map of Europe, dotted with clusters of wildlife crossings",
    credit: "Map: OpenFreeMap © OpenMapTiles, data © OpenStreetMap contributors",
  },
};

const SCRIMS: Record<"reindeer" | "road" | "numbers", SlideScrim> = {
  reindeer: {
    height: "63.3%", // 646 of 1020
    fill: "linear-gradient(to top, rgb(140 145 147 / 0.8), rgb(140 145 147 / 0.4) 64.3%, rgb(187 188 195 / 0))",
    // Progressive blur from 32% down to the full 36 at the bottom edge.
    blur: { start: "32%", max: "18px" },
  },
  road: {
    height: "56.7%", // 578 of 1020
    fill: "linear-gradient(1deg, rgb(31 60 14 / 0.69) 20%, rgb(78 78 78 / 0) 88.1%)",
    blur: { start: "10.4%", max: "10px" },
  },
  numbers: {
    height: "53.5%", // 546 of 1020
    fill: "linear-gradient(5.6deg, rgb(7 42 77 / 0.86) 26.2%, rgb(121 164 109 / 0.473) 68.6%, rgb(255 252 242 / 0) 89.4%)",
    blur: { start: "10.4%", max: "10px" },
    // The tilted gradient leaves its top-left corner partly opaque; fade it in so no edge shows.
    fadeIn: "35%",
  },
};

const ARTICLE_URL =
  "https://www.washingtonpost.com/nation/2026/12/02/worlds-largest-wildlife-crossing-aims-improve-dating-lives-cougars/";

const mapped = MAPPED_CROSSINGS.toLocaleString("en-US");

/** Outcome cards for Proof It Works. Each number is sourced in that crossing's side panel. */
const OUTCOMES = [
  {
    number: "80%+",
    title: "Fewer crashes in Banff",
    body: "Wildlife-vehicle collisions on the Trans-Canada Highway dropped by more than 80% after fencing and 44 crossings went in, and by nearly 90% for hoofed animals.",
  },
  {
    number: "150,000+",
    title: "Trips by 11 species",
    body: "Banff's large mammals used the crossings about 152,000 times over 17 years. Grizzly bears took up to five years to trust them.",
  },
  {
    number: "300%",
    title: "More pronghorn on the move",
    body: "At Trappers Point, Wyoming, pronghorn movement across the highway rose more than 300% and mule deer more than 60%, helping keep a 150-mile migration alive.",
  },
  {
    number: "85%",
    title: "Fewer crashes on I-25",
    body: "Wildlife crashes between Castle Rock and Monument, Colorado, fell 85% in the two years after five underpasses opened in 2022.",
  },
  {
    number: "~100",
    title: "Species on one bridge",
    body: "Singapore's Eco-Link@BKE recorded around 100 species using it between 2018 and 2021, including a critically endangered langur.",
  },
  {
    number: "$15M",
    title: "Expected return from one bridge",
    body: "Utah's Parleys Canyon overpass cut wildlife collisions by up to 77% and is expected to return $15 million in benefits over its lifetime.",
  },
];

const slides: Slide[] = [
  {
    id: "start",
    section: "start",
    content: (
      <PhotoSlide photo={PHOTOS.reindeer} scrim={SCRIMS.reindeer}>
        <h1 data-reveal="rise" style={revealDelay(200)} className="max-w-[1354px] font-display text-display-xl">
          Somewhere, a family of reindeer is walking over lanes of traffic.
        </h1>
        <div data-reveal="fade" style={revealDelay(350)} className="flex max-w-[1065px] flex-col gap-6 text-lead font-light">
          <p>
            Hey, I&apos;m Bora, a designer who&apos;s been building things to get better at AI stuff. Then I came
            across this{" "}
            <a href={ARTICLE_URL} target="_blank" rel="noreferrer" className="underline underline-offset-2">
              article
            </a>
            , which got me fascinated enough to share with my 6-year-old, so I built this site! Here you&apos;ll
            learn about the <strong className="font-bold">{mapped} crossings</strong> around the world and{" "}
            <strong className="font-bold">featured stories behind {FEATURED_COUNT} of the most famous</strong> ones.
          </p>
          <p>
            I hope you enjoy! <span aria-hidden="true">🐰🐢🐆🐻</span>
          </p>
        </div>
      </PhotoSlide>
    ),
  },
  {
    id: "habitats",
    section: "start",
    content: (
      <PhotoSlide photo={PHOTOS.road} scrim={SCRIMS.road}>
        <h2 data-reveal="rise" style={revealDelay(200)} className="max-w-[1065px] font-display text-display-xl">
          Roads cut habitats in two.
        </h2>
        <div data-reveal="fade" style={revealDelay(350)} className="flex max-w-[1065px] flex-col gap-6 text-lead">
          <p>
            Animals that try to cross die on them, and animals that stay put get cut off from food, territory and
            mates. Wildlife crossings are the fix: bridges, tunnels and rope lines built so animals can cross a road
            without touching it.
          </p>
          <p>
            Crossing Atlas maps {mapped} of them around the world, from a 60-foot squirrel bridge in Washington to an
            800-meter nature bridge in the Netherlands. Explore where they are, what each type is built for, and the
            stories behind {FEATURED_COUNT} of the most famous ones.
          </p>
        </div>
      </PhotoSlide>
    ),
  },
  {
    id: "numbers",
    section: "numbers",
    content: (
      <PhotoSlide photo={PHOTOS.numbers} scrim={SCRIMS.numbers} reveal="image">
        <div className="flex max-w-[1142px] flex-col gap-7.5">
          <h2 data-reveal="fade" className="font-display text-display-xl">
            <CountUp value={mapped} /> Crossings on the map.
          </h2>
          <div data-reveal="fade" style={revealDelay(300)} className="flex flex-col gap-5.5 text-lead tracking-slight">
            <p>
              That&apos;s how many wildlife crossings volunteers have mapped in OpenStreetMap so far. 89% are in
              Europe, where countries like the Netherlands have been building wildlife crossings since the 1980s. The
              United States has thousands more that nobody has mapped yet, so the true world total is higher.
            </p>
            <p className="italic">Footnote: OpenStreetMap data as of December 3, 2026.</p>
          </div>
        </div>
      </PhotoSlide>
    ),
  },
  {
    id: "why",
    section: "why",
    content: (
      // Positions are shares of the 1020px Figma frame (Why, 83:22020) so the layout holds on shorter screens.
      <div className="relative h-full bg-surface-page text-text-primary">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[53.5%]">
          <div className="scrim-blur absolute inset-0" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(5.6deg, rgb(198 176 142 / 0.335) 26.2%, rgb(255 252 242 / 0.679) 68.6%, rgb(255 252 242 / 0) 89.4%)",
            }}
          />
        </div>
        <h2 data-reveal="fade" className="absolute top-[18.8%] left-gutter max-w-[1054px] font-display text-headline text-text-display">
          {SPECIES_COUNT} Species. Built for safety. Built for survival.
        </h2>
        <AnimalGroupRail
          text={
            <p className="text-lead tracking-slight">
              US drivers hit 1 to 2 million large animals every year. Roads also split animal populations into smaller
              groups that slowly lose the genetic variety they need to stay healthy. Crossings fix both.{" "}
              <strong className="font-bold">
                Across 340 documented crossings in 32 countries, they were built for {SPECIES_COUNT} species, from
                grizzly bears to great crested newts.
              </strong>
            </p>
          }
        >
          {ANIMAL_GROUPS.map((g, i) => (
            <AnimalGroupCard key={g.slug} group={g} index={i} />
          ))}
        </AnimalGroupRail>
      </div>
    ),
  },
  {
    id: "proof",
    section: "proof",
    content: (
      <div className="flex h-full flex-col justify-center gap-10 bg-surface-page px-margin">
        <h2 data-reveal="fade" className="font-display text-display-lg">
          Proof it works
        </h2>
        <ul className="grid grid-cols-3 gap-6">
          {OUTCOMES.map((o, i) => (
            <DataCard key={o.title} {...o} index={i} />
          ))}
        </ul>
      </div>
    ),
  },
];

export default function Home() {
  return <IntroSlides slides={slides} />;
}
