"use client";

import { useState } from "react";
import { artistMatches } from "@/lib/music/artist-matches";
import { catalogArtists } from "@/lib/music/catalog";
import TrackLinks from "./track-links";
import styles from "./artist-matches.module.css";

const matches = artistMatches.map((match) => {
  const artist = catalogArtists.find(({ id }) => id === match.artistId);
  if (!artist) throw new Error(`Unknown artist match: ${match.artistId}`);
  return { ...match, artist };
});
const matchGenres = [...new Set(matches.map(({ genre }) => genre))];

export default function ArtistMatches() {
  const [selected, setSelected] = useState(matches[0]);
  const visibleMatches = matches.filter(({ genre }) => genre === selected.genre);

  function selectGenre(genre: (typeof matchGenres)[number]) {
    if (genre === selected.genre) return;
    const first = matches.find((match) => match.genre === genre);
    if (first) setSelected(first);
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
      <div className={`filter-tabs ${styles.genreFilters}`} role="group" aria-label="Filter artist matches by genre">
        {matchGenres.map((genre) => (
          <button
            key={genre}
            type="button"
            aria-pressed={selected.genre === genre}
            aria-controls="artist-match-choices"
            onClick={() => selectGenre(genre)}
          >
            {genre}
          </button>
        ))}
      </div>
      <div className={styles.layout}>
        <fieldset className={styles.picker} id="artist-match-choices">
          <legend>Pick a current artist or a sound you like</legend>
          <div className={styles.choices}>
            {visibleMatches.map((match) => (
              <label className={styles.choice} key={match.id}>
                <input
                  className="sr-only"
                  type="radio"
                  name="current-artist"
                  value={match.id}
                  checked={selected.id === match.id}
                  onChange={() => setSelected(match)}
                />
                <span className={styles.choiceCard}>
                  <span className={styles.choiceName}>{match.modernArtist}</span>
                  <span className={styles.taste}>{match.taste}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.result}>
          <div aria-live="polite" aria-atomic="true">
            <h3 className={styles.match}>
              If you like listening to <strong>{selected.modernArtist}</strong>,
              you’ll also love <span>{selected.artist.name}.</span>
            </h3>
            <p className={styles.reason}>{selected.reason}</p>
            <p className={styles.starter}>
              <span>Start with</span>
              <strong>“{selected.song}”</strong> ({selected.year})
            </p>
          </div>
          <TrackLinks artist={selected.artist} song={selected.song} />
        </div>
      </div>
    </section>
  );
}
