"use client";

import Image from "next/image";
import { useState } from "react";
import { artistPhotos } from "@/lib/music/artist-photos";
import { Spinner } from "@/app/components/feedback";

export default function ArtistPortrait({
  artistId,
  name,
  genre,
  number,
}: {
  artistId: string;
  name: string;
  genre: string;
  number: number;
}) {
  const entry = artistPhotos[artistId];
  const [imageIndex, setImageIndex] = useState(0);
  const [loadedSource, setLoadedSource] = useState<string | null>(null);
  const photo =
    imageIndex === 0 ? entry : imageIndex === 1 ? entry?.fallback : undefined;
  const credit = photo ?? entry;
  const spotifySleeve = credit?.src.startsWith("https://i.scdn.co/image/") ?? false;
  const loading = Boolean(photo && loadedSource !== photo.src);
  return (
    <>
      <div
        className={`record-art art-${artistId}${spotifySleeve && photo ? " record-art--spotify" : ""}`}
        aria-busy={loading}
      >
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 540px) 88vw, (max-width: 800px) 43vw, 29vw"
            unoptimized={spotifySleeve}
            className="artist-portrait"
            style={{
              objectFit: photo.fit ?? "cover",
              objectPosition: photo.position,
            }}
            onError={() => setImageIndex((current) => current + 1)}
            onLoad={() => setLoadedSource(photo.src)}
          />
        ) : entry ? (
          <div className="portrait-placeholder">
            <span>{name}</span>
            <small>{entry.kind === "sleeve" ? "Release artwork unavailable" : "Artist photo unavailable"}</small>
          </div>
        ) : (
          <div className="catalog-sleeve" aria-hidden="true">
            <span>{name}</span>
          </div>
        )}
        {loading && (
          <div className="portrait-loading" aria-hidden="true">
            <Spinner />
            <span>Loading artist photo…</span>
          </div>
        )}
        {(!spotifySleeve || !photo) && (
          <>
            <span className="record-code">
              SIDE B / {String(number).padStart(2, "0")}
            </span>
            <span className="record-genre">{genre}</span>
          </>
        )}
      </div>
      {credit && spotifySleeve ? (
        <div className="photo-credit">
          {photo && <span className="photo-caption">{credit.caption} · {genre}</span>}
          <a
            className="spotify-artwork-credit"
            href={credit.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View release on Spotify for ${name} (opens a new tab)`}
          >
            <Image src="/images/spotify-mark.png" alt="" width={21} height={21} unoptimized />
            View release on Spotify
          </a>
        </div>
      ) : credit && (
        <div className="photo-credit">
          <span className="photo-caption">{credit.caption}</span>
          <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
            {credit.kind === "sleeve"
              ? "Sleeve"
              : credit.kind === "video"
                ? "Video still"
                : "Photo"}
            : {credit.credit}
          </a>
          {credit.license && (
            <>
              <span aria-hidden="true"> · </span>
              {credit.licenseUrl ? (
                <a
                  href={credit.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {credit.license}
                </a>
              ) : (
                <span>{credit.license}</span>
              )}
            </>
          )}
          {credit.fit !== "contain" && <span> · Cropped to fit</span>}
        </div>
      )}
    </>
  );
}
