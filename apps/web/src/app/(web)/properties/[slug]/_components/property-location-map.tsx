"use client";

import { useEffect, useRef, useState } from "react";
import type { FanoMapController } from "@/components/luxury/lux-map-engine";
import { loadMapLibre } from "@/components/luxury/maplibre-loader";

interface Props {
  title: string;
  area: string;
  lng: number;
  lat: number;
  /** true when the pin is the listing's own address; false when it marks its community */
  exact: boolean;
  image?: string | null;
}

// The listing on a satellite map, tilted in 3D, with a link out to Google Maps' satellite view.
// The map and its library load only when the section comes near the screen.
export function PropertyLocationMap({ title, area, lng, lat, exact, image }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const ctrl = useRef<FanoMapController | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const el = mapRef.current;
    if (!box || !el) return;
    let cancelled = false;
    let started = false;

    const start = async () => {
      started = true;
      try {
        const [ml, engine] = await Promise.all([loadMapLibre(), import("@/components/luxury/lux-map-engine")]);
        if (cancelled) return;
        ctrl.current = engine.createFanoMap(ml, el, [{ title, area, kind: "home", lng, lat, image }], {}, { mode: "satellite", single: true });
        ctrl.current.map.once("load", () => setReady(true));
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !started) start();
      },
      { rootMargin: "400px 0px" }
    );
    near.observe(box);
    return () => {
      cancelled = true;
      near.disconnect();
      ctrl.current?.destroy();
      ctrl.current = null;
    };
  }, [title, area, lng, lat, image]);

  const googleMaps = `https://www.google.com/maps/@?api=1&map_action=map&center=${lat},${lng}&zoom=17&basemap=satellite`;

  return (
    <section id="location" className="scroll-mt-28">
      <p className="lx-eyebrow mb-4">Location</p>
      <h2 className="font-display text-[28px] font-normal leading-tight text-lx-text">{area}</h2>
      <p className="mb-8 mt-3 max-w-lg text-[14px] leading-[1.8] text-lx-text/65">
        {exact
          ? "The property on a satellite map. Drag to look around, or hold Ctrl (⌘ on Mac) and scroll to zoom."
          : `Shown in ${area}; ask us for the exact address. Drag to look around, or hold Ctrl (⌘ on Mac) and scroll to zoom.`}
      </p>
      <div ref={boxRef} className="lx-place-map relative h-[clamp(320px,52vh,520px)] overflow-hidden rounded-[6px]">
        <div className="absolute inset-0">
          <div ref={mapRef} className="h-full w-full" />
        </div>
        {!ready && !failed && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <p className="lx-map-loading font-label text-[10px] font-semibold uppercase tracking-[0.3em] text-[#E2A862]/80">Loading the map</p>
          </div>
        )}
        {failed && (
          <div className="absolute inset-0 grid place-items-center px-8 text-center">
            <p className="max-w-sm text-[14px] leading-[1.7] text-[#F4EFEA]/70">The map couldn&apos;t load just now.</p>
          </div>
        )}
        <div className="absolute left-4 top-4 z-[3] flex flex-wrap gap-2 sm:left-5 sm:top-5">
          <button type="button" onClick={() => ctrl.current?.goTo(-1)} className="lx-map-btn" disabled={!ready}>
            Recentre
          </button>
          <a href={googleMaps} target="_blank" rel="noopener noreferrer" className="lx-map-btn">
            Open in Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}
