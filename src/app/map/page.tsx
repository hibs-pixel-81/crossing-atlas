import type { Metadata } from "next";
import { MapLoader } from "@/components/map/MapLoader";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Explore the Atlas · Crossing Atlas",
  description: "A map of the world's wildlife crossings mapped in OpenStreetMap, with the stories behind 20 famous ones.",
};

export default function MapPage() {
  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader layout="compact" active="explore" />
      <main className="flex flex-1 flex-col">
        <h1 className="sr-only">Map of wildlife crossings</h1>
        <MapLoader />
      </main>
    </div>
  );
}
