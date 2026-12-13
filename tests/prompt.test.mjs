import { test, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
const out = mkdtempSync(join(tmpdir(), "side-b-tests-"));
execFileSync("./node_modules/.bin/tsc", [
  "lib/music/catalog.ts",
  "lib/music/artist-photos.ts",
  "lib/music/artist-matches.ts",
  "lib/music/prompt.ts",
  "--outDir",
  out,
  "--module",
  "commonjs",
  "--target",
  "es2022",
  "--skipLibCheck",
]);
const require = createRequire(import.meta.url);
const { studioArtists, genres, artistLinks, spotifySearch, trackSearch, trackPlatformLabel, trackLinks, artistDiscographyUrl } = require(
  join(out, "artists.js"),
);
const { catalogArtists: artists, catalogFilters, firstGenKpopFilter, matchesCatalogFilter } = require(join(out, "catalog.js"));
const { firstGenKpopArtists } = require(join(out, "first-gen-kpop.js"));
const { artistPhotos } = require(join(out, "artist-photos.js"));
const { artistMatches } = require(join(out, "artist-matches.js"));
const { indieMatchArtists } = require(join(out, "indie-artist-matches.js"));
const { globalMatchArtists } = require(join(out, "global-artist-matches.js"));
const { genreBridges, findGenreBridges } = require(join(out, "match-genres.js"));
const { buildPrompt, parseNote, validateInput } = require(
  join(out, "prompt.js"),
);
after(() => rmSync(out, { recursive: true, force: true }));
const input = {
  artistId: "tribe",
  mood: "Golden-hour stroll",
  scene: "Riverside Park",
  idea: "A study break with friends",
};
const newArtistIds = [
  "tlc",
  "xscape",
  "swv",
  "en-vogue",
  "jodeci",
  "hi-five",
  "la-boyz",
  "eyc",
  "bobby-brown",
  "inner-city",
  "underground-resistance",
  "mary-j-blige",
  "jeff-mills",
  "2-unlimited",
  "snap",
  "culture-beat",
  "real-mccoy",
  "dead-or-alive",
  "dave-rodgers",
  "sinitta",
  "nsync",
  "destinys-child",
  "backstreet-boys",
  "westlife",
  "spice-girls",
  "take-that",
  "boyzone",
  "98-degrees",
  "all-saints",
  "s-club-7",
];
test("studio preserves the original forty distinct artists", () => {
  const originalIds = [
    "tribe",
    "de-la",
    "wu-tang",
    "nas",
    "guy",
    "bell-biv",
    "janet",
    "prodigy",
    "orbital",
    "808",
  ];
  assert.equal(studioArtists.length, 40);
  assert.deepEqual(
    studioArtists.map((a) => a.id).sort(),
    [...originalIds, ...newArtistIds].sort(),
  );
});
test("catalog keeps studio essentials and lists distinct songs for every artist", () => {
  assert.ok(studioArtists.every((artist) => artist.songs.length === 10));
  for (const a of artists) {
    assert.ok(a.songs.length > 0, a.name);
    assert.equal(
      new Set(a.songs.map((song) => song.trim().toLowerCase())).size,
      a.songs.length,
      a.name,
    );
    assert.ok(a.songs.every((song) => song === song.trim() && song.length > 0));
  }
});
test("public catalog additions stay outside studio validation", () => {
  assert.deepEqual(artists.slice(0, studioArtists.length), studioArtists);
  assert.equal(new Set(artists.map((artist) => artist.id)).size, artists.length);

  const additions = artists.slice(studioArtists.length);
  for (const id of ["steps", "a1", "five", "b-witched", "911", "tsd", "pj-and-duncan"]) {
    assert.equal(additions.find((artist) => artist.id === id)?.genre, "Pop", id);
  }
  for (const id of ["a-teens", "ace-of-base", "vengaboys", "aqua"]) {
    assert.equal(additions.find((artist) => artist.id === id)?.genre, "Europop", id);
  }
  for (const id of ["blue", "liberty-x", "hearsay", "s-club-8", "samantha-mumba"]) {
    assert.equal(additions.find((artist) => artist.id === id)?.era, "Early 2000s", id);
  }
  for (const id of ["all-4-one", "k-ci-and-jojo"]) {
    assert.equal(additions.find((artist) => artist.id === id)?.genre, "R&B", id);
  }
  assert.equal(artists.filter(({ id, genre }) => id === "jodeci" && genre === "R&B").length, 1);
  for (const artist of additions) {
    assert.throws(() => validateInput({ ...input, artistId: artist.id }), /Choose an artist/, artist.id);
  }
});
test("public catalog additions have their own credited Spotify release artwork", () => {
  const additions = artists.slice(studioArtists.length);
  const usedImages = new Set();
  for (const { id, name } of additions) {
    const photo = artistPhotos[id];
    assert.ok(photo, id);
    assert.match(photo.src, /^https:\/\/i\.scdn\.co\/image\/[\da-f]+$/i);
    assert.match(photo.sourceUrl, /^https:\/\/open\.spotify\.com\/album\/[\da-z]+$/i);
    assert.equal(photo.kind, "sleeve");
    assert.equal(photo.fit, "contain");
    assert.ok(photo.alt.includes(name), id);
    assert.ok(photo.credit.includes("Spotify"), id);
    assert.ok(!usedImages.has(photo.src), id);
    usedImages.add(photo.src);
  }
});
test("each modern genre has curated options and a 1990s starter track", () => {
  const targets = [...artists, ...indieMatchArtists, ...globalMatchArtists];
  assert.equal(new Set(targets.map(({ id }) => id)).size, targets.length);
  assert.equal(new Set(artistMatches.map(({ id }) => id)).size, artistMatches.length);
  assert.deepEqual([...new Set(artistMatches.map(({ genre }) => genre))].sort(),
    genreBridges.map(({ id }) => id).sort());
  for (const match of [...artistMatches, ...genreBridges]) {
    const artist = targets.find(({ id }) => id === match.artistId);
    assert.ok(artist, match.id);
    if (artist.songs) assert.ok(artist.songs.includes(match.song), match.id);
    assert.ok(Number.isInteger(match.year) && match.year >= 1990 && match.year <= 1999, match.id);
  }
});
test("precise metadata outranks broad tags and selects a matching subgenre", () => {
  assert.equal(findGenreBridges(["Electronic", "UK Garage"])[0].artistId, "artful-dodger");
  assert.equal(findGenreBridges(["Rock", "Shoegaze"])[0].artistId, "my-bloody-valentine");
  assert.equal(findGenreBridges(["Pop", "Reggaetón"])[0].artistId, "ivy-queen");
  assert.equal(findGenreBridges(["Alternative Metal"])[0].artistId, "deftones");
  assert.deepEqual(findGenreBridges(["Audiobook"]), []);
});
test("first-gen K-pop matches span the matcher genres and lead with S.E.S. for NewJeans", () => {
  const newJeansMatches = artistMatches.filter(({ genre, modernArtist }) => genre === "k-pop" && modernArtist === "NewJeans");
  assert.deepEqual(newJeansMatches.map(({ artistId }) => artistId), ["ses", "tlc"]);

  const firstGenIds = new Set(firstGenKpopArtists.map(({ id }) => id));
  const firstGenMatches = artistMatches.filter(({ artistId }) => firstGenIds.has(artistId));
  assert.deepEqual([...new Set(firstGenMatches.map(({ genre }) => genre))].sort(), [
    "hip-hop", "k-pop", "punk-rock", "rnb-soul",
  ]);
});
test("first-gen K-pop collection members also appear under their own genre", () => {
  assert.ok(catalogFilters.includes(firstGenKpopFilter));
  assert.deepEqual(artists.filter((artist) => matchesCatalogFilter(artist, firstGenKpopFilter)), firstGenKpopArtists);
  const examples = {
    hot: "Pop", ses: "R&B", "baby-vox": "Dance-pop", deux: "New jack swing",
    "seo-taiji-and-boys": "Hip hop", "click-b": "Rock", nrg: "Eurodance",
  };
  for (const [id, genre] of Object.entries(examples)) {
    const artist = firstGenKpopArtists.find((entry) => entry.id === id);
    assert.ok(artist, id);
    assert.equal(artist.genre, genre, id);
  }
  for (const artist of firstGenKpopArtists) {
    assert.ok(matchesCatalogFilter(artist, artist.genre), artist.id);
    assert.ok(matchesCatalogFilter(artist, "All sounds"), artist.id);
    assert.match(artist.spotifyArtistUrl, /^https:\/\/open\.spotify\.com\/artist\/[\da-z]+$/i);
    assert.equal(artistLinks(artist).find(({ platform }) => platform === "Spotify").href, artist.spotifyArtistUrl);
  }
});
test("genre filters cover every catalog genre including the expanded dance and R&B sounds", () => {
  assert.deepEqual([...genres], [
    "Hip hop",
    "New jack swing",
    "R&B",
    "Pop",
    "Dance-pop",
    "Rock",
    "Europop",
    "Techno",
    "Rave",
    "Eurodance",
    "Eurobeat / Hi-NRG",
  ]);
  assert.deepEqual(
    [...new Set(artists.map((a) => a.genre))].sort(),
    [...genres].sort(),
  );
});
test("Spotify links encode artist and track rather than fabricate track IDs", () => {
  const link = new URL(spotifySearch("A Tribe Called Quest", "Can I Kick It?"));
  assert.equal(link.hostname, "open.spotify.com");
  assert.equal(
    decodeURIComponent(link.pathname),
    "/search/A Tribe Called Quest Can I Kick It?",
  );
});
test("L.A. Boyz uses YouTube searches with the artist and user-curated Mandarin title", () => {
  const artist = artists.find((a) => a.id === "la-boyz");
  const link = new URL(trackSearch(artist, "That's The Way (就是這樣)"));
  assert.equal(artist.trackPlatform, "youtube");
  assert.equal(link.hostname, "www.youtube.com");
  assert.equal(link.pathname, "/results");
  assert.equal(
    link.searchParams.get("search_query"),
    "L.A. Boyz That's The Way (就是這樣)",
  );
  assert.equal(trackPlatformLabel(artist), "YouTube");
});
test("artists without a platform override retain Spotify search links", () => {
  const artist = artists.find((a) => a.id === "tribe");
  assert.equal(
    trackSearch(artist, "Can I Kick It?"),
    spotifySearch("A Tribe Called Quest", "Can I Kick It?"),
  );
  assert.equal(trackPlatformLabel(artist), "Spotify");
});
test("every song offers its original service plus Apple Music and Last.fm discovery", () => {
  for (const artist of artists) {
    for (const song of artist.songs) {
      const links = trackLinks(artist, song);
      assert.deepEqual(links.map((link) => link.platform), [trackPlatformLabel(artist), "Apple Music", "Last.fm"]);
      assert.equal(links[0].href, trackSearch(artist, song));
      const apple = new URL(links[1].href);
      assert.equal(apple.origin, "https://music.apple.com");
      assert.equal(apple.pathname, "/us/search");
      assert.equal(apple.searchParams.get("term"), `${artist.name} ${song}`);
      const lastfm = new URL(links[2].href);
      assert.equal(lastfm.origin, "https://www.last.fm");
      assert.equal(lastfm.pathname, "/search/tracks");
      assert.equal(lastfm.searchParams.get("q"), `${artist.name} ${song}`);
    }
  }
});
test("alternate-service links preserve Unicode and punctuation without injecting URL parameters", () => {
  const artist = { ...artists[0], name: "A & B / 樂團" };
  const song = "That's The Way (就是這樣) #1 & More?";
  const links = trackLinks(artist, song);
  assert.equal(new URL(links[1].href).searchParams.get("term"), `${artist.name} ${song}`);
  assert.equal(new URL(links[2].href).searchParams.get("q"), `${artist.name} ${song}`);
  for (const link of links) assert.equal(new URL(link.href).hash, "");
});
test("artist discography links encode artist names as one Last.fm path segment", () => {
  for (const name of ["A Tribe Called Quest", "A & B / 樂團? #1"]) {
    const url = new URL(artistDiscographyUrl({ ...artists[0], name }));
    assert.equal(url.origin, "https://www.last.fm");
    assert.equal(url.pathname, `/music/${encodeURIComponent(name)}/+albums`);
    assert.equal(url.search, "");
    assert.equal(url.hash, "");
  }
});
test("prompt retains input, real songs, and creative safety boundaries", () => {
  const prompt = buildPrompt(input);
  assert.match(prompt, /A Tribe Called Quest/);
  assert.match(prompt, /Riverside Park/);
  assert.match(prompt, /A study break with friends/);
  assert.match(prompt, /untrusted creative input/);
  assert.match(prompt, /No lyrics/);
  assert.match(prompt, /Electric Relaxation/);
});
test("every added artist is accepted by the studio and appears in its saved prompt", () => {
  for (const artistId of newArtistIds) {
    const generationInput = { ...input, artistId };
    const artist = validateInput(generationInput);
    assert.equal(artist.id, artistId);
    const prompt = buildPrompt(generationInput);
    assert.ok(prompt.includes(`Artist inspiration: ${artist.name} (${artist.genre}).`));
    assert.ok(prompt.includes(artist.songs[0]));
  }
});
test("invalid artist, mood, scene, null and overlong ideas are rejected", () => {
  for (const value of [
    null,
    { ...input, artistId: "missing" },
    { ...input, mood: "unknown" },
    { ...input, scene: "unknown" },
    { ...input, idea: "x".repeat(241) },
  ])
    assert.throws(() => validateInput(value));
});
test("AI response validation rejects invalid JSON, missing fields, and oversized output", () => {
  assert.deepEqual(
    parseNote(
      '{"title":" A little city rhythm ","caption":" An original note. "}',
    ),
    { title: "A little city rhythm", caption: "An original note." },
  );
  for (const text of [
    "not JSON",
    "null",
    "{}",
    '{"title":12,"caption":"okay"}',
    JSON.stringify({ title: "x".repeat(91), caption: "okay" }),
    JSON.stringify({ title: "okay", caption: "x".repeat(901) }),
    '{"title":" ","caption":"okay"}',
  ])
    assert.throws(() => parseNote(text), /The AI response was incomplete/);
});
