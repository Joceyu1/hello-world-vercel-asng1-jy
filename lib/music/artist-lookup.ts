import "server-only";

import { findGenreBridges, normalizeArtistName } from "./match-genres";

export type ArtistLookupCandidate = {
  name: string;
  detail: string;
  genres: string[];
  source: "MusicBrainz" | "Apple Music";
  sourceUrl: string;
};

export type ArtistLookupResult = {
  candidates: ArtistLookupCandidate[];
  issue: "not-found" | "unsupported" | "unavailable" | "invalid-query" | null;
};

type MusicBrainzArtist = {
  id?: string;
  name?: string;
  type?: string;
  area?: { name?: string };
  disambiguation?: string;
  aliases?: Array<{ name?: string }>;
  genres?: Array<{ name?: string; count?: number }>;
  tags?: Array<{ name?: string; count?: number }>;
};

type AppleArtist = {
  artistId?: number;
  artistName?: string;
  artistLinkUrl?: string;
  primaryGenreName?: string;
};

const providerTimeout = 3_000;
const providerCacheSeconds = 60 * 60;
const candidateLimit = 12;
const musicBrainzId = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const musicBrainzUserAgent =
  "SIDE-B/1.0 (https://hello-world-vercel-asng1-jy.vercel.app/)";

// Warm instances pace new requests without queueing visitors behind a busy provider.
let lastMusicBrainzRequest = -Infinity;
let lastAppleRequest = -Infinity;

function metadataText(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, 200) : "";
}

async function readMetadata(url: URL, headers?: HeadersInit): Promise<unknown> {
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(providerTimeout),
      next: { revalidate: providerCacheSeconds },
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

async function searchMusicBrainz(
  name: string,
): Promise<ArtistLookupCandidate[] | null> {
  const now = Date.now();
  if (now - lastMusicBrainzRequest < 1_000) return null;
  lastMusicBrainzRequest = now;

  const quotedName = name.replace(/["\\]/g, "\\$&");
  const url = new URL("https://musicbrainz.org/ws/2/artist/");
  url.search = new URLSearchParams({
    query: `artist:"${quotedName}" OR alias:"${quotedName}"`,
    limit: String(candidateLimit),
    fmt: "json",
  }).toString();
  const body = (await readMetadata(url, {
    "User-Agent": musicBrainzUserAgent,
  })) as { artists?: unknown } | null;
  if (!Array.isArray(body?.artists)) return null;

  const query = normalizeArtistName(name);
  return (body.artists as MusicBrainzArtist[]).flatMap(
    (artist): ArtistLookupCandidate[] => {
      const id = metadataText(artist?.id);
      const displayName = metadataText(artist?.name);
      if (!displayName || !musicBrainzId.test(id)) return [];

      const aliases = Array.isArray(artist.aliases) ? artist.aliases : [];
      if (
        normalizeArtistName(displayName) !== query &&
        !aliases.some(
          (alias) => normalizeArtistName(metadataText(alias?.name)) === query,
        )
      )
        return [];

      const genreInfo = Array.isArray(artist.genres) ? artist.genres : [];
      const tags = Array.isArray(artist.tags) ? artist.tags : [];
      const genres = [
        ...new Set(
          [...genreInfo, ...tags]
            .filter((tag) => tag?.count === undefined || tag.count > 0)
            .map((tag) => metadataText(tag?.name))
            .filter(Boolean),
        ),
      ];
      const detail = [artist.disambiguation, artist.type, artist.area?.name]
        .map(metadataText)
        .filter(Boolean)
        .join(" · ");

      return [
        {
          name: displayName,
          detail,
          genres,
          source: "MusicBrainz",
          sourceUrl: `https://musicbrainz.org/artist/${id}`,
        },
      ];
    },
  );
}

async function searchApple(
  name: string,
): Promise<ArtistLookupCandidate[] | null> {
  const now = Date.now();
  if (now - lastAppleRequest < 3_000) return null;
  lastAppleRequest = now;

  const url = new URL("https://itunes.apple.com/search");
  url.search = new URLSearchParams({
    term: name,
    media: "music",
    entity: "musicArtist",
    limit: String(candidateLimit),
    country: "US",
  }).toString();
  const body = (await readMetadata(url)) as { results?: unknown } | null;
  if (!Array.isArray(body?.results)) return null;

  const query = normalizeArtistName(name);
  return (body.results as AppleArtist[]).flatMap(
    (artist): ArtistLookupCandidate[] => {
      const name = metadataText(artist?.artistName);
      const id = artist?.artistId;
      if (
        !name ||
        normalizeArtistName(name) !== query ||
        !id ||
        !Number.isSafeInteger(id) ||
        id < 0
      )
        return [];

      const genre = metadataText(artist.primaryGenreName);
      const link = metadataText(artist.artistLinkUrl);
      const providedLink = URL.canParse(link) ? new URL(link) : null;
      const sourceUrl =
        providedLink?.protocol === "https:" &&
        providedLink.hostname === "music.apple.com" &&
        providedLink.pathname.endsWith(`/${id}`)
          ? providedLink.href
          : `https://music.apple.com/us/artist/${id}`;

      return [
        {
          name,
          detail: genre,
          genres: genre ? [genre] : [],
          source: "Apple Music",
          sourceUrl,
        },
      ];
    },
  );
}

function hasGenreBridge(candidate: ArtistLookupCandidate) {
  return findGenreBridges(candidate.genres).length > 0;
}

function uniqueCandidates(candidates: ArtistLookupCandidate[]) {
  return [
    ...new Map(
      candidates.map((candidate) => [candidate.sourceUrl, candidate]),
    ).values(),
  ].slice(0, candidateLimit);
}

export async function lookupArtist(name: string): Promise<ArtistLookupResult> {
  const musicBrainz = await searchMusicBrainz(name);
  if (musicBrainz?.some(hasGenreBridge)) {
    return { candidates: uniqueCandidates(musicBrainz), issue: null };
  }

  const apple = await searchApple(name);
  if (
    apple?.length === 1 &&
    musicBrainz?.length === 1 &&
    hasGenreBridge(apple[0]) &&
    !musicBrainz[0].detail &&
    normalizeArtistName(apple[0].name) ===
      normalizeArtistName(musicBrainz[0].name)
  ) {
    return { candidates: apple, issue: null };
  }
  const candidates = uniqueCandidates([
    ...(apple ?? []),
    ...(musicBrainz ?? []),
  ]);
  if (candidates.some(hasGenreBridge)) return { candidates, issue: null };
  if (candidates.length) return { candidates, issue: "unsupported" };
  return {
    candidates,
    issue: musicBrainz && apple ? "not-found" : "unavailable",
  };
}
