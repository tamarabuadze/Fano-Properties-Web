// Old listing URLs that were renamed in the admin, mapped to their new slug.
// A request for an old slug is sent on with a permanent redirect, so links
// already shared and indexed keep working. The redirect only applies once no
// listing uses the old slug any more, so this list is safe to ship before the
// slug itself is changed in the admin.
export const LEGACY_PROPERTY_SLUGS: Record<string, string> = {
  // "Polly" was a misspelling, and "ground-m" is Ground + Mezzanine
  "polly-clinic-front-facing-unit-ground-m": "poly-clinic-front-facing-unit-ground-mezzanine",
  // An office, not a penthouse loft
  "hq-by-rove-penthouse-loft-business-bay": "hq-by-rove-office-business-bay",
  // The Symphony is in Meydan, not Business Bay
  "the-symphony-by-imtiaz-offices-business-bay": "the-symphony-by-imtiaz-offices-meydan",
};
