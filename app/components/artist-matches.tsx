"use client";

import { useState } from "react";
import { artistMatches } from "@/lib/music/artist-matches";
import { artists } from "@/lib/music/artists";
import TrackLinks from "./track-links";
import styles from "./artist-matches.module.css";

const matches = artistMatches.map((match) => {
  const artist = artists.find(({ id }) => id === match.artistId);
  if (!artist) throw new Error(`Unknown artist match: ${match.artistId}`);
  return { ...match, artist };
});

export default function ArtistMatches() {
  const [selected, setSelected] = useState(matches[0]);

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
      <div className={styles.layout}>
        <fieldset className={styles.picker}>
          <legend>Pick a current artist or a sound you like</legend>
          <div className={styles.choices}>
            {matches.map((match) => (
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
