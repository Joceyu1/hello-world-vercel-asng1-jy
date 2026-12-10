"use client";
import ArrowIcon from "@/app/components/arrow-icon";
import ArtistPortrait from "@/app/components/artist-portrait";
import TrackLinks from "./track-links";
import GenreTabs, { useGenre } from "./genre-tabs";
import { useRef, useState, type CSSProperties } from "react";
import {
  artistLinks,
  genreDescriptions,
  type Artist,
} from "@/lib/music/artists";
import { catalogArtists, firstGenKpopFilter, matchesCatalogFilter } from "@/lib/music/catalog";
import { firstGenKpopPlaylistUrl } from "@/lib/music/first-gen-kpop";

const trackCount = catalogArtists.reduce(
  (total, artist) => total + artist.songs.length,
  0,
);

function searchText(text: string) {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/['’‘]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function TrackList({ artist, songs }: { artist: Artist; songs: string[] }) {
  return (
    <ol className="track-list">
      {songs.map((song) => (
        <li key={song}>
          <span>{String(artist.songs.indexOf(song) + 1).padStart(2, "0")}</span>
          <div className="track-details">
            <span className="track-title">{song}</span>
            <TrackLinks artist={artist} song={song} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function Catalog() {
  const { genre, setGenre } = useGenre();
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const searchResults = useRef<HTMLParagraphElement>(null);
  const query = search.trim();
  const term = searchText(query);
  const matches = catalogArtists.flatMap((artist) => {
    if (!query) return [{ artist, matchingSongs: [] }];
    if (!term) return [];
    const artistText = searchText(`${artist.name} ${(artist.aliases ?? []).join(" ")} ${artist.hometown}`);
    if (artistText.includes(term)) return [{ artist, matchingSongs: [] }];
    const matchingSongs = artist.songs.filter((song) => searchText(song).includes(term));
    return matchingSongs.length ? [{ artist, matchingSongs }] : [];
  });
  const filtered = matches.filter(({ artist }) => matchesCatalogFilter(artist, genre));
  const hiddenMatches = query ? matches.length - filtered.length : 0;
  const playlist = genre === firstGenKpopFilter
    ? { label: "1st Generation Bops on Spotify", href: firstGenKpopPlaylistUrl }
    : genre === "Pop"
      ? { label: "UK-Pop playlist on Spotify", href: "https://open.spotify.com/playlist/7jGEEXHOV0BQeWT53j8JY0" }
      : null;

  function clearSearch() {
    setSearch("");
    searchInput.current?.focus();
  }

  function searchAllGenres() {
    setGenre("All sounds");
    searchResults.current?.focus();
  }
  return (
    <section id="collection" className="section collection">
      <div className="section-heading catalog-heading">
        <div>
          <p className="eyebrow">03 / THE RECORD COLLECTION</p>
          <h2>
            Crate-digging.
            <br />
            <span className="street-accent">No gatekeeping.</span>
          </h2>
        </div>
        <div className="catalog-heading-tools">
          <p>
            {catalogArtists.length} artists. {trackCount} essentials.{" "}
            <br />
            Find your next repeat listen.
          </p>
          <label className="search-box">
            <span className="sr-only">Search artists or songs</span>
            <span aria-hidden="true">⌕</span>
            <input
              ref={searchInput}
              type="search"
              placeholder="Find an artist or track…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>
      </div>
      <div className="catalog-controls">
        <GenreTabs variant="catalog" />
      </div>
      <p className="catalog-note">
        Hand-picked essentials from the late 80s and 90s, plus early-2000s pop
        favorites. Choose Spotify, YouTube, Apple Music, or Last.fm to explore
        each song. Availability and playback depend on the service. Artist
        photographs may be from later years.
      </p>
      <div className="catalog-results">
        <p
          ref={searchResults}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {query
            ? `${filtered.length} matching ${filtered.length === 1 ? "artist" : "artists"}`
            : `${filtered.length} of ${catalogArtists.length} artists`}
          {" · "}{genre}
          {query ? ` · “${query}”` : ""}
          {hiddenMatches > 0 && ` · ${hiddenMatches} more across the collection`}
        </p>
        {query && (
          <div className="filter-tabs" role="group" aria-label="Search actions">
            <button type="button" onClick={clearSearch}>
              Clear search
            </button>
            {hiddenMatches > 0 && (
              <button type="button" onClick={searchAllGenres}>
                Search all genres
              </button>
            )}
          </div>
        )}
      </div>
      {genre === "All sounds" ? (
        <h3 className="sr-only">Artists in the collection</h3>
      ) : filtered.length > 0 && (
        <header className="genre-introduction">
          <div>
            <p className="eyebrow">KNOW THE SOUND</p>
            <h3>{genre}</h3>
          </div>
          <p>
            {genre === firstGenKpopFilter
              ? "Explore Korea's early idol groups, vocal acts, rock bands, club performers, and hip-hop crews. Each act also appears under its primary sound."
              : genreDescriptions[genre]}
            {playlist && (
              <a
                className="catalog-playlist-link"
                href={playlist.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {playlist.label} <ArrowIcon />
              </a>
            )}
          </p>
        </header>
      )}
      <div className="artist-grid">
        {filtered.map(({ artist, matchingSongs }) => (
          <article
            className="artist-card"
            key={artist.id}
            style={{ "--record-color": artist.color } as CSSProperties}
          >
            <ArtistPortrait
              artistId={artist.id}
              name={artist.name}
              genre={artist.genre}
              number={catalogArtists.indexOf(artist) + 1}
            />
            <div className="artist-info">
              <div className="artist-meta">
                <span>{artist.hometown}</span>
                <span>{artist.era ? `${artist.era} · ${artist.years}` : artist.years}</span>
              </div>
              <h4>{artist.name}</h4>
              {matchingSongs.length > 0 && (
                <div className="catalog-track-matches">
                  <p>{matchingSongs.length === 1 ? "Matching track" : "Matching tracks"}</p>
                  <TrackList artist={artist} songs={matchingSongs} />
                </div>
              )}
              <p>{artist.bio}</p>
              <div className="artist-discovery-links">
                {artistLinks(artist).map(({ platform, href }) => (
                  <a
                    key={platform}
                    className="artist-discography"
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={platform === "Last.fm"
                      ? `Explore ${artist.name}'s discography on Last.fm (opens a new tab)`
                      : platform === "Spotify" && artist.spotifyArtistUrl
                        ? `Open ${artist.name} on Spotify (opens a new tab)`
                        : `Search for ${artist.name} on ${platform} (opens a new tab)`}
                  >
                    {platform === "Last.fm" ? "Explore discography on Last.fm" : platform}{" "}
                    <ArrowIcon />
                  </a>
                ))}
              </div>
              {matchingSongs.length < artist.songs.length && (
                <details>
                  <summary>
                    {artist.songs.length - matchingSongs.length}
                    {matchingSongs.length > 0 ? " more" : ""} essential{" "}
                    {artist.songs.length - matchingSongs.length === 1 ? "track" : "tracks"}
                    {artist.trackPlatform === "youtube" ? " · YouTube" : ""}{" "}
                    <span aria-hidden="true">
                      <ArrowIcon />
                    </span>
                  </summary>
                  <TrackList
                    artist={artist}
                    songs={artist.songs.filter((song) => !matchingSongs.includes(song))}
                  />
                </details>
              )}
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <p>
            {hiddenMatches > 0
              ? `No matches in ${genre}.`
              : "No artists or tracks match this search."}
          </p>
        </div>
      )}
    </section>
  );
}
