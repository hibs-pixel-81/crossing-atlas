// Animal-group cards on "Why They're Built" (Figma: Why, 83:22020).
// Copy and counts are as set in Figma, except Wild pigs and Pronghorn: their descriptions were
// swapped in Figma. Pronghorn now has the Trappers Point text; Wild pigs uses Woeste Hoeve
// (Rijkswaterstaat; Lutra 2008, via data/featured.json). Counts are species named as targets across the
// Saving Nature Wildlife Corridor Database's 340 documented crossings (see the site copy).
// Illustrations are Bora's ink-and-watercolor drawings, cut to the Figma crop at 2x.

export type AnimalGroup = {
  slug: string;
  title: string;
  description: string;
  count: number;
  /** Displayed size of the illustration in px, from the Figma card. */
  image: { width: number; height: number; fit?: "contain" };
};

export const ANIMAL_GROUPS: AnimalGroup[] = [
  {
    slug: "wolves-foxes",
    title: "Wolves & foxes",
    description:
      "Smart and adaptable, they're often the first to test a new crossing. The first animal caught on camera on Washington's I-90 bridge was a coyote.",
    count: 9,
    image: { width: 185, height: 121 },
  },
  {
    slug: "wild-pigs",
    title: "Wild pigs",
    description:
      "Wild boar and red deer kept crossing where the A50 split the Netherlands' Veluwe forest. Twenty years after a bridge opened there in 1988, a study found boar using it often.",
    count: 1,
    image: { width: 172, height: 101 },
  },
  {
    slug: "wild-cats",
    title: "Wild cats",
    description:
      "From LA's mountain lions to Florida panthers, big cats need huge territories. The world's largest wildlife crossing was built for them.",
    count: 8,
    image: { width: 183, height: 111 },
  },
  {
    slug: "badgers-martens-weasels",
    title: "Badgers, martens & weasels",
    description:
      "Low to the ground and active at night, they cross where we rarely see them. Badgers and pine martens leave tracks on Dutch nature bridges.",
    count: 7,
    image: { width: 185, height: 92 },
  },
  {
    slug: "squirrels",
    title: "Squirrels",
    description:
      "Squirrels got one of the world's first famous crossings: a 60-foot bridge made of fire hose, hung over a Washington street in 1963.",
    count: 4,
    image: { width: 127, height: 109 },
  },
  {
    slug: "rabbits-hares",
    title: "Rabbits & hares",
    description:
      "Fast but easily spooked, they cross where there's cover. Planted overpasses give them a hiding place halfway across.",
    count: 5,
    image: { width: 88, height: 135 },
  },
  {
    slug: "pangolins",
    title: "Pangolins",
    description:
      "Singapore may have had as few as 75 Sunda pangolins left. Two forest bridges now help this critically endangered animal stay off the road.",
    count: 1,
    image: { width: 233, height: 78 },
  },
  {
    slug: "amphibians",
    title: "Amphibians",
    description: "Frogs, toads and salamanders migrate to breeding ponds on rainy nights, often straight across a road.",
    count: 18,
    image: { width: 100, height: 64, fit: "contain" },
  },
  {
    slug: "bears",
    title: "Bears",
    description:
      "Bears take their time to trust a crossing. Banff's grizzlies took up to five years, and now they're regulars.",
    count: 4,
    image: { width: 178, height: 116 },
  },
  {
    slug: "reptiles",
    title: "Reptiles",
    description:
      "Turtles and snakes move slowly and warm up on asphalt, which makes roads especially deadly for them.",
    count: 10,
    image: { width: 126, height: 68 },
  },
  {
    slug: "pronghorn",
    title: "Pronghorn species",
    description:
      "North America's fastest land animal won't go into a tunnel. In Wyoming, an open-sky overpass helped pronghorn movement jump more than 300%.",
    count: 21,
    image: { width: 161, height: 148 },
  },
  {
    slug: "crustaceans",
    title: "Crustaceans",
    description:
      "Every year, Christmas Island's red crabs march from the forest to the sea, so the island built them their own bridge and tunnels.",
    count: 1,
    image: { width: 117, height: 75, fit: "contain" },
  },
  {
    slug: "deer-elk",
    title: "Deer & elk",
    description:
      "Red deer are why the Netherlands built its first wildlife bridges in 1988. Today, elk cross one Washington bridge more than 1,300 times a year.",
    count: 12,
    image: { width: 159, height: 152 },
  },
];
