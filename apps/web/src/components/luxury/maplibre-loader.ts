import type { MapLibre } from "./lux-map-engine";

// MapLibre GL (the open-source map renderer) from the jsDelivr CDN, pinned with integrity hashes,
// fetched only when a map comes near the screen. Shared by the homepage map and the property pages.
const ML = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl";
const ML_JS_SRI = "sha384-nXMl9YiLoSG5KBPTFgvxVuIqQQcqIvo0bFrvoEaGJC6r7IibIzF1S36Zbf/sKBtL";
const ML_CSS_SRI = "sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK";

let loading: Promise<MapLibre> | null = null;
export function loadMapLibre(): Promise<MapLibre> {
  const w = window as unknown as { maplibregl?: MapLibre };
  if (w.maplibregl) return Promise.resolve(w.maplibregl);
  loading ??= new Promise<MapLibre>((resolve, reject) => {
    const css = document.createElement("link");
    Object.assign(css, { rel: "stylesheet", href: `${ML}.css`, integrity: ML_CSS_SRI, crossOrigin: "anonymous" });
    document.head.appendChild(css);
    const js = document.createElement("script");
    Object.assign(js, { src: `${ML}.js`, integrity: ML_JS_SRI, crossOrigin: "anonymous", async: true });
    js.onload = () => (w.maplibregl ? resolve(w.maplibregl) : reject(new Error("MapLibre missing")));
    js.onerror = () => {
      loading = null;
      reject(new Error("MapLibre failed to load"));
    };
    document.head.appendChild(js);
  });
  return loading;
}
