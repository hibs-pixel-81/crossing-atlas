"use client";

import dynamic from "next/dynamic";
import { MAPPED_CROSSINGS } from "@/lib/site";
import { MapStatus } from "./MapStatus";

/**
 * MapLibre reads `window` when imported, so the explorer loads only in the browser.
 * The loading card is in the initial HTML until it arrives.
 */
const MapExplorer = dynamic(() => import("./MapExplorer"), {
  ssr: false,
  loading: () => (
    <div className="relative flex-1">
      <MapStatus state="loading" count={MAPPED_CROSSINGS} />
    </div>
  ),
});

export function MapLoader() {
  return <MapExplorer />;
}
