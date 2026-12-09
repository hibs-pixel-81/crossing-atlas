# Crossing Atlas

An interactive atlas of the world's wildlife crossings: the bridges, tunnels, culverts and rope lines built so animals can cross a road without touching it.

**Live site:** https://crossing-atlas.vercel.app

- **Intro:** five full-screen slides (Start Here, By The Numbers, Why They're Built, Proof It Works) with scroll snapping.
- **Map:** 2,400 crossings from OpenStreetMap, clustered and filterable by type and continent, with 20 featured crossings that open a side panel with a photo, facts and sources.

Built by Bora as a design-and-AI portfolio project. Designed in Figma, built for desktop (1440px).

## Stack

- [Next.js 16](https://nextjs.org) App Router, React 19, TypeScript
- [Tailwind CSS 4](https://tailwindcss.com), configured entirely through CSS tokens
- [MapLibre GL](https://maplibre.org) with a custom style on [OpenFreeMap](https://openfreemap.org) tiles
- Static data only: no database, no API keys

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run dev` and `npm run build` first run `npm run data:map`, which writes the files the map downloads into `public/data/`.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no output |
| `npm run data:crossings` | Fetch a fresh OpenStreetMap snapshot into `data/crossings.geojson` (`-- --cache` reuses the last response) |
| `npm run data:map` | Build `public/data/` from `data/` |

## Project structure

```
src/
  app/
    globals.css        Design tokens (see below) and the few global styles
    layout.tsx         Fonts and the small-screen notice
    page.tsx           Intro slides: copy, photos and scrims
    map/page.tsx       The map
  components/
    ui/                Shared building blocks: Button, Icon, TypeChip, CrossingMarker
    intro/             Slide pieces: IntroSlides, PhotoSlide, DataCard, AnimalGroupCard, AnimalGroupRail
    map/               MapExplorer (state), MapCanvas (MapLibre), FilterToolbar, FeaturedPanel,
                       SidebarTab, MapControls, MapStatus
    SiteHeader.tsx     Navigation, full on the intro and compact on the map
  lib/                 Typed data and rules, no UI
    crossing-types.ts  How an OpenStreetMap feature becomes underpass, overpass, culvert, bat or rope
    marker-shapes.ts   Marker SVGs from the Figma components, used on the map and in chips
    featured.ts        Types for the featured crossings
    animal-groups.ts   Cards on Why They're Built
    continents.ts, map-data.ts, site.ts, fonts.ts
scripts/
  fetch-crossings.ts   OpenStreetMap (Overpass API) → data/crossings.geojson
  build-map-data.ts    data/ → public/data/
  copy-map-worker.ts   Copies MapLibre's worker into public/vendor/
data/
  crossings.geojson    OpenStreetMap snapshot, December 3, 2026
  featured.json        The 20 featured crossings: facts, sources, photo credits
```

The scripts run with Node's built-in TypeScript support (Node 22.18+), so the files in `src/lib` they import avoid enums and other syntax Node can't strip.

## Design system

The Figma file is the source of truth. Its variables are mirrored as Tailwind 4 theme tokens in [`src/app/globals.css`](src/app/globals.css), and Tailwind's default palette is switched off, so only these tokens exist.

- **Colors, two tiers.** Primitives (`cream-50`, `sage-700`, `forest-700`, `ink-950`…) hold the raw values. Semantic tokens name the role (`surface-page`, `text-primary`, `text-muted`, `border-control`, `accent-default`) and point at a primitive. Components use the semantic names.
- **Crossing types.** Each type has its own color token (`crossing-overpass`, `crossing-bat`…) that drives the map markers, the filter chips and the legend. The map reads them from CSS at runtime, so a change in one place updates all three.
- **Type scale, named by role:** `stat`, `display-xl`, `headline`, `display-lg`, `figure`, `title`, `lead`, `body`, `label`, `chip`, `eyebrow`… each with its line height and letter spacing.
- **Two typefaces:** The Seasons for display and Stevie Sans for text, both from Adobe Fonts. Weights are named `light`, `book`, `medium` and `bold`.
- **Spacing, radius, elevation:** a 4px spacing base plus layout tokens (`margin`, `gutter`, `panel`, `header`), radii (`card`, `panel`, `pill`…) and two shadows (`panel`, `float`).
- **Motion:** two durations (`state` 300ms for hovers, presses and fades; `enter` 500ms for things that slide in), two easings, and `transition-state` and `press` utilities. Visitors who ask for reduced motion get instant changes.

Values that are one layout's geometry, such as a slide's text width or a card's fixed size, stay inline in the component, with a comment naming the Figma frame they come from.

## Data

- **Crossings:** every OpenStreetMap feature tagged `man_made=wildlife_crossing`, fetched through the Overpass API. Proposed and under-construction crossings are left out. Each crossing's type comes from its tags (`layer` decides overpass or underpass when nothing else does), and its continent from its location. © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright).
- **Featured crossings:** researched by hand. Each fact in the side panel links to its source.
- **Animal-group counts:** species named as targets across the 340 crossings in the Saving Nature Wildlife Corridor Database.

## Images and credits

- **Animal illustrations** are by Bora.
- **Featured crossing photos:** each photo's author and licence are shown in its side panel and listed in `data/featured.json`.
  - Most are openly licensed: Wikimedia Commons and Flickr photos under Creative Commons, and Dutch aerial imagery from Beeldmateriaal Nederland (CC BY 4.0).
  - Some come from news outlets and transportation agencies, credited to their source. They are used here for a non-commercial portfolio project, and permission to reuse them has not been confirmed.
- **Intro photos:** Heather Sunderland (CC BY 2.0, via Wikimedia Commons); Rhett A. Butler, Mongabay.
- **Map:** OpenFreeMap, © OpenMapTiles, data © OpenStreetMap contributors.

If you own one of these images and would like it credited differently or removed, please open an issue.
