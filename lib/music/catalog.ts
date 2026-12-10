import { genres, studioArtists, type Artist, type Genre } from "./artists";
import { europopArtists } from "./europop-artists";
import { firstGenKpopArtists } from "./first-gen-kpop";
import { rnbCatalogArtists } from "./rnb-catalog-artists";
import { ukPopArtists } from "./uk-pop-artists";

// The public catalog can grow independently of the studio's database allowlist.
export const catalogArtists = [
  ...studioArtists,
  ...ukPopArtists,
  ...europopArtists,
  ...rnbCatalogArtists,
  ...firstGenKpopArtists,
];

export const firstGenKpopFilter = "First-gen K-pop";
export type CatalogFilter = "All sounds" | typeof firstGenKpopFilter | Genre;
export const catalogFilters: CatalogFilter[] = ["All sounds", firstGenKpopFilter, ...genres];
const firstGenKpopIds = new Set(firstGenKpopArtists.map(({ id }) => id));

export function matchesCatalogFilter(artist: Artist, filter: CatalogFilter) {
  if (filter === "All sounds") return true;
  if (filter === firstGenKpopFilter) return firstGenKpopIds.has(artist.id);
  return artist.genre === filter;
}

export function getDailyArtist() {
  return catalogArtists[Math.floor(Date.now() / 86400000) % catalogArtists.length];
}
