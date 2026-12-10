import { existsSync } from "node:fs";
import path from "node:path";
import { formatPlace, isOptimizedImageHost, splitListingTitle } from "@fano/utils";

// The homepage hero plays the Featured properties one after another (components/luxury/lux-hero.tsx).
//
// Which properties: every published property ticked "Featured" in the admin, newest first.
// What plays for each one:
//   - its own film, if public/hero-reel/<property-slug>.mp4 exists (and <property-slug>.jpg as its poster);
//     6 to 10 seconds, landscape, H.264 MP4, no sound needed, ideally under 3 MB;
//   - otherwise its cover photo, with a slow camera drift so the hero still moves.
// With no Featured properties the hero falls back to the Dubai aerial film.

export type HeroReelSlide = {
  key: string;
  name: string;
  area: string;
  href?: string;
  /** Film to play; without one the still image drifts slowly instead */
  video?: string;
  image: string;
  /** Image host Next's optimiser can't fetch from (see isOptimizedImageHost) */
  unoptimized?: boolean;
};

export const HERO_FALLBACK: HeroReelSlide = {
  key: "dubai-aerial",
  name: "Dubai",
  area: "Business Bay · Downtown",
  video: "/hero-aerial.mp4",
  image: "/hero-aerial.jpg",
};

type FeaturedProperty = { slug: string; title: string; location: string; city: string; coverImage: string };

const REEL_DIR = path.join(process.cwd(), "public", "hero-reel");

export function heroReelFromProperties(properties: FeaturedProperty[]): HeroReelSlide[] {
  const slides = properties
    .filter((p) => p.coverImage)
    .map((p): HeroReelSlide => {
      const hasFilm = existsSync(path.join(REEL_DIR, `${p.slug}.mp4`));
      const hasPoster = hasFilm && existsSync(path.join(REEL_DIR, `${p.slug}.jpg`));
      return {
        key: p.slug,
        name: splitListingTitle(p.title).headline,
        area: formatPlace(p.location, p.city),
        href: `/properties/${p.slug}`,
        video: hasFilm ? `/hero-reel/${p.slug}.mp4` : undefined,
        image: hasPoster ? `/hero-reel/${p.slug}.jpg` : p.coverImage,
        unoptimized: !hasPoster && !isOptimizedImageHost(p.coverImage),
      };
    });
  return slides.length ? slides : [HERO_FALLBACK];
}
