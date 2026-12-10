import { studioArtists } from "./artists";
import { europopArtists } from "./europop-artists";
import { rnbCatalogArtists } from "./rnb-catalog-artists";
import { ukPopArtists } from "./uk-pop-artists";

// The public catalog can grow independently of the studio's database allowlist.
export const catalogArtists = [...studioArtists, ...ukPopArtists, ...europopArtists, ...rnbCatalogArtists];

export function getDailyArtist() {
  return catalogArtists[Math.floor(Date.now() / 86400000) % catalogArtists.length];
}
