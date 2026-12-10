import type { ArtistPhoto } from "./artist-photos";

function albumSleeve(
  artist: string,
  release: string,
  src: string,
  sourceUrl: string,
): ArtistPhoto {
  return {
    src,
    alt: `Cover of ${release} by ${artist}`,
    caption: `Sleeve image · ${release}`,
    credit: "Album artwork via Spotify",
    sourceUrl,
    kind: "sleeve",
    fit: "contain",
  };
}

export const europopArtistPhotos: Record<string, ArtistPhoto> = {
  "a-teens": albumSleeve(
    "A*Teens",
    "The ABBA Generation",
    "https://i.scdn.co/image/ab67616d0000b273ed5d904678566454e11363da",
    "https://open.spotify.com/album/7yThsnF2X40rQDxZl1lRoB",
  ),
  "ace-of-base": albumSleeve(
    "Ace of Base",
    "The Sign",
    "https://i.scdn.co/image/ab67616d0000b273fda5556cb6981c3113df6175",
    "https://open.spotify.com/album/5UwIyIyFzkM7wKeGtRJPgB",
  ),
  vengaboys: albumSleeve(
    "Vengaboys",
    "The Party Album!",
    "https://i.scdn.co/image/ab67616d0000b27350fcab12b2e2e0ee0019ac53",
    "https://open.spotify.com/album/2hy9sLDt7IVAvJRGVdzZnx",
  ),
  aqua: albumSleeve(
    "Aqua",
    "Aquarium",
    "https://i.scdn.co/image/ab67616d0000b2736ed73e6a250141ec27e2a680",
    "https://open.spotify.com/album/352aQVj7KvOlzfY6t6NRm6",
  ),
  "eiffel-65": albumSleeve(
    "Eiffel 65",
    "Europop",
    "https://i.scdn.co/image/ab67616d0000b27363d5a6f7b79c5b7d75d2ace9",
    "https://open.spotify.com/album/65jtw2LL6r3aVvDD7PSXtV",
  ),
  "alice-deejay": albumSleeve(
    "Alice Deejay",
    "Who Needs Guitars Anyway?",
    "https://i.scdn.co/image/ab67616d0000b2738d897b8994ce008298200408",
    "https://open.spotify.com/album/7wyEph8JrTyNFNPmRCu3pU",
  ),
  "la-bouche": albumSleeve(
    "La Bouche",
    "Sweet Dreams",
    "https://i.scdn.co/image/ab67616d0000b273d9f98206dc1513d8de71f6ee",
    "https://open.spotify.com/album/4adqftIYavKgrnLyOD5gxZ",
  ),
  "toy-box": albumSleeve(
    "Toy-Box",
    "FanTastic",
    "https://i.scdn.co/image/ab67616d0000b273217ad0d06bdf511798990acb",
    "https://open.spotify.com/album/7pZA63LsjuRCziMYfjEYjf",
  ),
  daze: albumSleeve(
    "Daze",
    "Super Heroes",
    "https://i.scdn.co/image/ab67616d0000b27352e0dcf6bd926c129c092648",
    "https://open.spotify.com/album/37Zd5cmnjUQBxfkSe05OTp",
  ),
  "captain-jack": albumSleeve(
    "Captain Jack",
    "The Mission",
    "https://i.scdn.co/image/ab67616d0000b2737747b8a1e0c19898191e79a6",
    "https://open.spotify.com/album/6Szz8TwnGxRpFwu1s4v5OB",
  ),
  rednex: albumSleeve(
    "Rednex",
    "Sex & Violins",
    "https://i.scdn.co/image/ab67616d0000b273a4fe57b156def68bdcc6f58b",
    "https://open.spotify.com/album/3MLXp4rTGt1USufyODvXuz",
  ),
};
