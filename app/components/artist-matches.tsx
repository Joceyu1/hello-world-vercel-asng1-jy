"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { artistMatches } from "@/lib/music/artist-matches";
import type { ArtistLookupResult } from "@/lib/music/artist-lookup";
import { catalogArtists } from "@/lib/music/catalog";
import { globalMatchArtists } from "@/lib/music/global-artist-matches";
import { indieMatchArtists } from "@/lib/music/indie-artist-matches";
import {
  findGenreBridges,
  genreBridges,
  getGenreBridge,
  normalizeArtistName,
  type MatchArtist,
  type ModernGenre,
} from "@/lib/music/match-genres";
import TrackLinks from "./track-links";
import styles from "./artist-matches.module.css";

const artists = new Map<string, MatchArtist>(
  [...catalogArtists, ...indieMatchArtists, ...globalMatchArtists].map(
    (artist) => [artist.id, artist],
  ),
);

function matchArtist(artistId: string) {
  const artist = artists.get(artistId);
  if (!artist) throw new Error(`Unknown artist match: ${artistId}`);
  return artist;
}

const matches = artistMatches.map((match) => ({
  ...match,
  artist: matchArtist(match.artistId),
  key: normalizeArtistName(match.modernArtist),
}));
const artistChoices = [
  ...new Map(matches.map(({ key, modernArtist }) => [key, modernArtist])),
];
const aliases = matches.flatMap(({ aliases, key }) =>
  (aliases ?? []).map((alias) => ({ alias: normalizeArtistName(alias), key })),
);

type LookupState =
  | { status: "loading"; query: string }
  | { status: "ready"; query: string; result: ArtistLookupResult };

function MatchCard({
  modernArtist,
  artist,
  song,
  year,
  reason,
}: {
  modernArtist: string;
  artist: MatchArtist;
  song: string;
  year: number;
  reason: string;
}) {
  return (
    <>
      <h3 className={styles.match}>
        If you like listening to <strong>{modernArtist}</strong>, try
        <span>{artist.name}</span>
      </h3>
      <p className={styles.reason}>{reason}</p>
      <p className={styles.starter}>
        <span>Start with</span>
        <strong>“{song}”</strong> ({year})
      </p>
      <TrackLinks artist={artist} song={song} />
    </>
  );
}

export default function ArtistMatches() {
  const [selected, setSelected] = useState(matches[0]);
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [lookup, setLookup] = useState<LookupState | null>(null);
  const [candidateIndex, setCandidateIndex] = useState<number | null>(null);
  const [genreIndex, setGenreIndex] = useState(0);
  const request = useRef<AbortController | null>(null);
  const searchField = useRef<HTMLInputElement>(null);

  useEffect(() => () => request.current?.abort(), []);

  const term = normalizeArtistName(query);
  const suggestions =
    term && query !== submitted
      ? artistChoices
          .filter(
            ([key]) =>
              key.includes(term) ||
              aliases.some(
                (entry) => entry.key === key && entry.alias.includes(term),
              ),
          )
          .slice(0, 6)
      : [];
  const visibleArtists = matches.filter(
    (match, index) =>
      match.genre === selected.genre &&
      matches.findIndex(
        (entry) => entry.genre === match.genre && entry.key === match.key,
      ) === index,
  );
  const curatedChoices = matches.filter((match) => match.key === selected.key);
  const genre = getGenreBridge(selected.genre);
  const ready = lookup?.status === "ready" ? lookup : null;
  const candidates = ready?.result.candidates ?? [];
  const candidate =
    candidateIndex === null ? undefined : candidates[candidateIndex];
  const inferredGenres = candidate
    ? findGenreBridges(candidate.genres)
        .filter(
          ({ artistId }) =>
            normalizeArtistName(matchArtist(artistId).name) !==
            normalizeArtistName(candidate.name),
        )
        .slice(0, 3)
    : [];
  const inferred = inferredGenres[genreIndex];
  const evidence = candidate?.genres
    .filter((tag) =>
      inferred?.tags.some(
        (known) => normalizeArtistName(known) === normalizeArtistName(tag),
      ),
    )
    .slice(0, 4);

  function clearLookup() {
    request.current?.abort();
    setLookup(null);
    setCandidateIndex(null);
    setGenreIndex(0);
  }

  function browse(match: (typeof matches)[number]) {
    clearLookup();
    setQuery("");
    setSubmitted("");
    setSelected(match);
  }

  function chooseCurated(key: string) {
    const match = matches.find((entry) => entry.key === key);
    if (!match) return;
    clearLookup();
    setSelected(match);
    setSubmitted(match.modernArtist);
    setQuery(match.modernArtist);
  }

  async function searchArtist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = query.trim();
    if (!name) return;
    const exact =
      artistChoices.find(([key]) => key === term)?.[0] ??
      aliases.find(({ alias }) => alias === term)?.key;
    if (exact) {
      chooseCurated(exact);
      return;
    }

    clearLookup();
    setSubmitted(name);
    setQuery(name);
    setLookup({ status: "loading", query: name });
    const controller = new AbortController();
    request.current = controller;
    try {
      const response = await fetch(
        `/api/artist-lookup?q=${encodeURIComponent(name)}`,
        {
          signal: controller.signal,
        },
      );
      const result: ArtistLookupResult = await response.json();
      if (controller.signal.aborted) return;
      if (!Array.isArray(result.candidates))
        throw new Error("Invalid artist lookup response");
      setLookup({ status: "ready", query: name, result });
      if (result.candidates.length === 1) setCandidateIndex(0);
    } catch {
      if (controller.signal.aborted) return;
      setLookup({
        status: "ready",
        query: name,
        result: { candidates: [], issue: "unavailable" },
      });
    }
  }

  function clearSearch() {
    clearLookup();
    setQuery("");
    setSubmitted("");
    searchField.current?.focus();
  }

  let resultMessage = "";
  if (lookup?.status === "loading") {
    resultMessage = `Looking up “${lookup.query}”…`;
  } else if (ready && !inferred) {
    if (ready.result.issue === "unavailable") {
      resultMessage =
        "Music search is temporarily unavailable. Try again or browse by modern genre.";
    } else if (candidate) {
      resultMessage = `We found ${candidate.name}, but couldn’t identify a strong genre match. Browse by modern genre to explore ’90s artists.`;
    } else if (candidates.length > 1) {
      resultMessage = "Choose the artist you meant to see their match.";
    } else if (ready.result.issue === "invalid-query") {
      resultMessage = "Enter an artist name to search.";
    } else {
      resultMessage = `We couldn’t find “${ready.query}.” Check the spelling or browse by modern genre.`;
    }
  }

  return (
    <section
      id="artist-matches"
      className={`section ${styles.section}`}
      aria-labelledby="artist-matches-heading"
    >
      <div className="section-heading">
        <h2 id="artist-matches-heading">
          Find your <span className={styles.headingAccent}>’90s match.</span>
        </h2>
      </div>
      <form
        className={styles.search}
        role="search"
        aria-label="Find a ’90s artist match"
        onSubmit={searchArtist}
      >
        <label htmlFor="modern-artist-search">
          Search for a current artist
        </label>
        <div className={styles.searchControls}>
          <input
            id="modern-artist-search"
            ref={searchField}
            type="search"
            placeholder="Try NewJeans, Billie Eilish, or a favorite artist"
            value={query}
            onChange={(event) => {
              clearLookup();
              setSubmitted("");
              setQuery(event.target.value);
            }}
            required
            maxLength={100}
          />
          <button
            className="button button-lime"
            type="submit"
            disabled={!query.trim() || lookup?.status === "loading"}
          >
            Find a match
          </button>
          {query && (
            <button
              type="button"
              className={styles.clear}
              onClick={clearSearch}
            >
              Clear search
            </button>
          )}
        </div>
        {suggestions.length > 0 && (
          <ul
            className={styles.suggestions}
            aria-label="Artists with curated matches"
          >
            {suggestions.map(([key, name]) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => {
                    chooseCurated(key);
                    searchField.current?.focus();
                  }}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>
      {candidates.length > 1 && (
        <fieldset className={styles.disambiguation}>
          <legend>Which artist did you mean?</legend>
          {candidates.map((option, index) => (
            <button
              key={option.sourceUrl}
              type="button"
              aria-pressed={candidateIndex === index}
              onClick={() => {
                setCandidateIndex(index);
                setGenreIndex(0);
              }}
            >
              {option.name}
              {option.detail ? ` · ${option.detail}` : ""}
            </button>
          ))}
        </fieldset>
      )}
      <div
        className={`${styles.layout} ${submitted ? styles.resultFirst : ""}`}
      >
        <div className={styles.browser}>
          <div className={styles.genreFilters}>
            <label htmlFor="modern-artist-genre">Browse by modern genre</label>
            <select
              id="modern-artist-genre"
              value={selected.genre}
              onChange={(event) => {
                const genre = event.target.value as ModernGenre;
                const first = matches.find((match) => match.genre === genre);
                if (first) browse(first);
              }}
            >
              {genreBridges.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <p className={styles.genreBridge}>
              ’90s sounds <strong>{genre.era}</strong>
            </p>
          </div>
          <fieldset className={styles.picker}>
            <legend>Pick a current artist</legend>
            <div className={styles.choices}>
              {visibleArtists.map((match) => (
                <label className={styles.choice} key={match.id}>
                  <input
                    className="sr-only"
                    type="radio"
                    name="current-artist"
                    value={match.id}
                    checked={!lookup && selected.key === match.key}
                    onChange={() => browse(match)}
                  />
                  <span className={styles.choiceCard}>
                    <span className={styles.choiceName}>
                      {match.modernArtist}
                    </span>
                    <span className={styles.taste}>{match.taste}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className={styles.result}>
          {resultMessage ? (
            <p className={styles.resultStatus} role="status">
              {resultMessage}
            </p>
          ) : candidate && inferred ? (
            <>
              <div aria-live="polite" aria-atomic="true">
                <p className={styles.resultContext}>
                  {inferred.label} <span aria-hidden="true">→</span>{" "}
                  {inferred.era}
                </p>
                <MatchCard
                  modernArtist={candidate.name}
                  artist={matchArtist(inferred.artistId)}
                  song={inferred.song}
                  year={inferred.year}
                  reason={inferred.reason}
                />
              </div>
              <p className={styles.metadata}>
                Genre match based on{" "}
                <a
                  href={candidate.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {candidate.source}
                </a>
                {evidence?.length ? ` · ${evidence.join(", ")}` : ""}
              </p>
              {inferredGenres.length > 1 && (
                <div
                  className={styles.matchChoices}
                  role="group"
                  aria-label="Other genre matches"
                >
                  {inferredGenres.map((option, index) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={genreIndex === index}
                      onClick={() => setGenreIndex(index)}
                    >
                      {matchArtist(option.artistId).name} · {option.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div aria-live="polite" aria-atomic="true">
                <p className={styles.resultContext}>
                  {genre.label} <span aria-hidden="true">→</span>{" "}
                  {selected.artist.genre}
                </p>
                <MatchCard
                  modernArtist={selected.modernArtist}
                  artist={selected.artist}
                  song={selected.song}
                  year={selected.year}
                  reason={selected.reason}
                />
              </div>
              {curatedChoices.length > 1 && (
                <div
                  className={styles.matchChoices}
                  role="group"
                  aria-label={`Matches for ${selected.modernArtist}`}
                >
                  {curatedChoices.map((match) => (
                    <button
                      key={match.id}
                      type="button"
                      aria-pressed={match.id === selected.id}
                      onClick={() => setSelected(match)}
                    >
                      {match.artist.name}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
