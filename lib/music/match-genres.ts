import type { Artist } from "./artists";

export type MatchArtist = Pick<Artist, "id" | "name" | "trackPlatform"> & {
  genre: string;
};

type BridgeDetails = {
  label: string;
  era: string;
  tags: readonly string[];
  artistId: string;
  song: string;
  year: number;
  reason: string;
};

const bridges = {
  "alt-rnb": {
    label: "Alternative R&B & neo-soul",
    era: "Neo-soul & alternative R&B",
    tags: [
      "alternative r&b",
      "alt r&b",
      "neo-soul",
      "psychedelic soul",
      "progressive soul",
    ],
    artistId: "erykah-badu",
    song: "On & On",
    year: 1997,
    reason:
      "An unhurried bass groove and conversational vocals make room for the small details in Badu’s phrasing.",
  },
  "rnb-soul": {
    label: "R&B, soul & vocal groups",
    era: "R&B, soul & new jack swing",
    tags: [
      "r&b",
      "soul",
      "contemporary r&b",
      "rhythm and blues",
      "r&b/soul",
      "new jack swing",
      "urban contemporary",
      "soul music",
      "quiet storm",
    ],
    artistId: "swv",
    song: "Use Your Heart",
    year: 1996,
    reason:
      "Soft vocal layers and a roomy groove show how ’90s R&B could make a slow jam feel intimate and expansive at once.",
  },
  "hip-hop": {
    label: "Hip-hop & rap",
    era: "Jazz rap, boom bap & ’90s hip-hop",
    tags: [
      "hip hop",
      "hip hop/rap",
      "rap",
      "trap",
      "drill",
      "boom bap",
      "jazz rap",
      "alternative hip hop",
      "conscious hip hop",
      "east coast hip hop",
      "west coast hip hop",
      "hardcore hip hop",
      "cloud rap",
      "underground hip hop",
      "experimental hip hop",
      "korean hip hop",
      "grime",
    ],
    artistId: "tribe",
    song: "Check the Rhime",
    year: 1991,
    reason:
      "Warm jazz samples and back-and-forth verses are a starting point for the sample-based production and flow of ’90s rap.",
  },
  "pop-dance-pop": {
    label: "Pop & dance-pop",
    era: "Dance-pop, Europop & vocal pop",
    tags: [
      "pop",
      "dance-pop",
      "teen pop",
      "pop music",
      "mainstream pop",
      "adult contemporary",
      "bubblegum pop",
      "british pop",
      "pop rock",
    ],
    artistId: "spice-girls",
    song: "Say You'll Be There",
    year: 1996,
    reason:
      "A clipped bass line and traded leads pull the verses into a huge shared chorus, a blueprint for rhythm-led pop hooks.",
  },
  "k-pop": {
    label: "K-pop",
    era: "First-gen K-pop, dance-pop & new jack swing",
    tags: [
      "k-pop",
      "korean pop",
      "korean idol",
      "korean dance-pop",
      "k-pop dance",
      "asia pop",
    ],
    artistId: "ses",
    song: "('Cause) I'm Your Girl",
    year: 1997,
    reason:
      "S.E.S. brings the buoyant vocal handoffs and swinging drums that became a familiar combination in Korean idol pop.",
  },
  "j-pop": {
    label: "J-pop",
    era: "’90s J-pop & Japanese dance-pop",
    tags: ["j-pop", "japanese pop", "japanese idol", "shibuya-kei"],
    artistId: "namie-amuro",
    song: "Chase the Chance",
    year: 1995,
    reason:
      "The racing keys and rapid vocal phrasing show the club energy that helped shape ’90s J-pop.",
  },
  electropop: {
    label: "Hyperpop & electropop",
    era: "Eurodance, synth-pop & bubblegum dance",
    tags: [
      "hyperpop",
      "electropop",
      "synth-pop",
      "synthwave",
      "dance",
      "electronic",
      "edm",
      "bubblegum dance",
      "eurodance",
      "europop",
      "electro",
      "digital hardcore",
    ],
    artistId: "2-unlimited",
    song: "No Limit",
    year: 1993,
    reason:
      "Big synths, a relentless kick, and a hook built like a chant make a direct route into the decade’s maximalist club pop.",
  },
  "house-garage": {
    label: "House & UK garage",
    era: "’90s house, UK garage & club soul",
    tags: [
      "house",
      "house music",
      "deep house",
      "acid house",
      "uk garage",
      "speed garage",
      "garage house",
      "2-step garage",
      "chicago house",
      "french house",
      "progressive house",
      "tech house",
      "future garage",
    ],
    artistId: "inner-city",
    song: "Pennies from Heaven",
    year: 1992,
    reason:
      "A steady kick and gospel-inflected lead show the vocal and rhythmic connection between classic house and newer club tracks.",
  },
  "jungle-dnb": {
    label: "Jungle & drum and bass",
    era: "Breakbeat hardcore, jungle & ’90s rave",
    tags: [
      "jungle",
      "drum and bass",
      "drum & bass",
      "dnb",
      "breakbeat",
      "breakcore",
      "breakbeat hardcore",
      "liquid funk",
      "atmospheric drum and bass",
    ],
    artistId: "prodigy",
    song: "Out of Space",
    year: 1992,
    reason:
      "Cut-up vocals and a skittering break link the track to the fast, sample-driven sound that grew out of UK rave.",
  },
  downtempo: {
    label: "Downtempo & trip hop",
    era: "’90s Bristol trip hop & downtempo",
    tags: ["trip hop", "downtempo", "bristol sound", "illbient"],
    artistId: "portishead",
    song: "Sour Times",
    year: 1994,
    reason:
      "A close vocal floats over an uneasy sample loop and deep drums, a combination that helped define Bristol trip hop.",
  },
  "techno-trance": {
    label: "Techno & trance",
    era: "Detroit techno, rave & Eurotrance",
    tags: [
      "techno",
      "trance",
      "detroit techno",
      "hard techno",
      "minimal techno",
      "acid techno",
      "melodic techno",
      "dub techno",
      "eurotrance",
      "uplifting trance",
      "progressive trance",
      "hard trance",
    ],
    artistId: "orbital",
    song: "Halcyon and On and On",
    year: 1993,
    reason:
      "A repeating rhythm under long synth and vocal loops lets the tension and release build gradually.",
  },
  "indie-alternative": {
    label: "Indie & alternative",
    era: "Jangle pop, indie rock & alternative",
    tags: [
      "indie",
      "alternative",
      "rock",
      "indie pop",
      "indie rock",
      "alternative rock",
      "alternative pop",
      "bedroom pop",
      "jangle pop",
      "lo-fi indie",
      "art pop",
      "art rock",
      "college rock",
      "britpop",
      "post-punk",
    ],
    artistId: "the-sundays",
    song: "Here's Where the Story Ends",
    year: 1990,
    reason:
      "Chiming guitars and an intimate lead vocal show why ’90s jangle pop still resonates in melody-first indie music.",
  },
  shoegaze: {
    label: "Shoegaze & dream pop",
    era: "’90s shoegaze & dream pop",
    tags: ["shoegaze", "dream pop", "noise pop", "nu gaze", "ethereal wave"],
    artistId: "my-bloody-valentine",
    song: "When You Sleep",
    year: 1991,
    reason:
      "A simple pop melody emerges through layers of bent guitars, the combination at the heart of shoegaze.",
  },
  folk: {
    label: "Indie folk & singer-songwriter",
    era: "’90s indie folk & acoustic songwriting",
    tags: [
      "folk",
      "indie folk",
      "folk pop",
      "folk rock",
      "acoustic",
      "singer-songwriter",
      "contemporary folk",
    ],
    artistId: "elliott-smith",
    song: "Between the Bars",
    year: 1997,
    reason:
      "The close vocal and fingerpicked guitar make every small turn in the melody and lyric audible.",
  },
  jazz: {
    label: "Jazz & jazz-pop",
    era: "’90s vocal jazz & jazz fusion",
    tags: [
      "jazz",
      "jazz pop",
      "vocal jazz",
      "jazz fusion",
      "nu jazz",
      "contemporary jazz",
      "smooth jazz",
      "acid jazz",
      "bossa nova",
    ],
    artistId: "diana-krall",
    song: "Let's Face the Music and Dance",
    year: 1999,
    reason:
      "A gently syncopated rhythm and closely phrased vocal give the standard the intimacy of a small-group jazz performance.",
  },
  "punk-rock": {
    label: "Punk & heavier rock",
    era: "Pop-punk, grunge & ’90s heavy alternative",
    tags: [
      "punk",
      "punk rock",
      "pop-punk",
      "skate punk",
      "hardcore punk",
      "emo",
      "post-hardcore",
      "grunge",
      "hard rock",
      "alternative metal",
      "metal",
      "nu metal",
      "metalcore",
      "progressive metal",
    ],
    artistId: "green-day",
    song: "Basket Case",
    year: 1994,
    reason:
      "A distorted guitar riff and sprinting drums give the anxious, melodic hook its pop-punk urgency.",
  },
  "latin-pop": {
    label: "Latin pop & alternative",
    era: "Latin pop, Tejano & Latin alternative",
    tags: [
      "latin",
      "latin pop",
      "latin music",
      "latin alternative",
      "latin rock",
      "pop latino",
      "spanish pop",
      "tejano",
    ],
    artistId: "selena",
    song: "I Could Fall in Love",
    year: 1995,
    reason:
      "Selena’s intimate lead and a gently swaying arrangement trace one of the decade’s big Latin pop crossovers.",
  },
  reggaeton: {
    label: "Reggaetón & urbano",
    era: "’90s Puerto Rican underground & early reggaetón",
    tags: [
      "reggaeton",
      "latin trap",
      "musica urbana",
      "urbano latino",
      "latin hip hop",
      "dembow",
      "latin rhythm",
      "latin urban",
    ],
    artistId: "ivy-queen",
    song: "Como Mujer",
    year: 1997,
    reason:
      "Ivy Queen’s clipped, forceful delivery points back to the Puerto Rican underground scene that shaped reggaetón.",
  },
  afrobeats: {
    label: "Afrobeats & Afropop",
    era: "Afrobeat & ’90s West African grooves",
    tags: [
      "afrobeats",
      "afropop",
      "afro pop",
      "afro-fusion",
      "afrosounds",
      "afrobeat",
      "african",
      "afro soul",
    ],
    artistId: "femi-kuti",
    song: "Beng Beng Beng",
    year: 1998,
    reason:
      "Interlocking percussion, bass, and horns connect today’s Afropop discovery to an earlier Nigerian dance-music tradition.",
  },
  country: {
    label: "Country & country-pop",
    era: "’90s country-pop & Nashville country",
    tags: [
      "country",
      "country pop",
      "contemporary country",
      "country rock",
      "alternative country",
      "americana",
      "alt-country",
    ],
    artistId: "shania-twain",
    song: "You're Still the One",
    year: 1997,
    reason:
      "Acoustic guitar and a close lead vocal lift into a pop-scale chorus, the mix that pushed ’90s country into the mainstream.",
  },
} as const satisfies Record<string, BridgeDetails>;

export type ModernGenre = keyof typeof bridges;
export type GenreBridge = BridgeDetails & { id: ModernGenre };

export const genreBridges: GenreBridge[] = (
  Object.keys(bridges) as ModernGenre[]
).map((id) => ({ id, ...bridges[id] }));

export function getGenreBridge(id: ModernGenre): GenreBridge {
  return { id, ...bridges[id] };
}

export function normalizeArtistName(name: string) {
  const text = name.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "");
  return text.replace(/[^\p{L}\p{N}]/gu, "") || text.trim();
}

const broadTags = new Set([
  "pop",
  "dance",
  "electronic",
  "alternative",
  "rock",
  "latin",
  "african",
  "latinurban",
]);
const normalizedTags = genreBridges.map((bridge) => [
  ...new Set(bridge.tags.map(normalizeArtistName)),
]);

const subgenrePicks: Partial<
  Record<
    ModernGenre,
    readonly Pick<
      BridgeDetails,
      "tags" | "artistId" | "song" | "year" | "reason"
    >[]
  >
> = {
  "hip-hop": [
    {
      tags: ["hardcore hip hop", "trap", "drill"],
      artistId: "wu-tang",
      song: "C.R.E.A.M.",
      year: 1993,
      reason:
        "A spare, haunting piano loop and hard drums leave space for the MCs to set the mood with their phrasing.",
    },
    {
      tags: [
        "east coast hip hop",
        "boom bap",
        "conscious hip hop",
        "underground hip hop",
      ],
      artistId: "nas",
      song: "The World Is Yours",
      year: 1994,
      reason:
        "Its swung drum loop and vivid, conversational verses trace one of the defining ’90s examples of boom bap storytelling.",
    },
  ],
  "house-garage": [
    {
      tags: ["uk garage", "speed garage", "2-step garage", "future garage"],
      artistId: "artful-dodger",
      song: "Re-Rewind (The Crowd Say Bo Selecta)",
      year: 1999,
      reason:
        "The shuffling two-step drums make room for the vocals to switch between sung lines and quick rhythmic phrases.",
    },
  ],
  jazz: [
    {
      tags: ["jazz fusion", "nu jazz", "acid jazz"],
      artistId: "medeski-martin-wood",
      song: "Bubblehouse",
      year: 1996,
      reason:
        "The trio uses organ, bass, and drums to turn a repeating funk figure into a fast-moving improvisation.",
    },
  ],
  "techno-trance": [
    {
      tags: [
        "techno",
        "detroit techno",
        "hard techno",
        "minimal techno",
        "acid techno",
        "dub techno",
      ],
      artistId: "jeff-mills",
      song: "Changes of Life",
      year: 1992,
      reason:
        "A hard kick and a short, insistent synth phrase give the track the forward motion characteristic of Detroit techno.",
    },
    {
      tags: [
        "trance",
        "eurotrance",
        "uplifting trance",
        "progressive trance",
        "hard trance",
      ],
      artistId: "alice-deejay",
      song: "Better Off Alone",
      year: 1999,
      reason:
        "A repeating synth lead and a minimal vocal hook make this an immediate example of melodic ’90s trance-pop.",
    },
  ],
  "punk-rock": [
    {
      tags: ["grunge"],
      artistId: "hole",
      song: "Violet",
      year: 1994,
      reason:
        "A tense verse builds into a blast of distorted guitar and a shouted chorus, the dynamic swing at the heart of grunge.",
    },
    {
      tags: [
        "alternative metal",
        "metal",
        "nu metal",
        "metalcore",
        "progressive metal",
      ],
      artistId: "deftones",
      song: "My Own Summer (Shove It)",
      year: 1997,
      reason:
        "A low, stop-start riff and vocals that shift from near-whisper to scream bridge atmospheric and heavy ’90s guitar music.",
    },
  ],
};

export function findGenreBridges(genres: readonly string[]): GenreBridge[] {
  const tags = new Set(genres.map(normalizeArtistName));
  return genreBridges
    .map((bridge, index) => ({
      bridge,
      score: normalizedTags[index].reduce(
        (score, tag) =>
          score + (tags.has(tag) ? (broadTags.has(tag) ? 1 : 8) : 0),
        0,
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ bridge }) => {
      const pick = subgenrePicks[bridge.id]?.find(({ tags: styles }) =>
        styles.some((style) => tags.has(normalizeArtistName(style))),
      );
      return pick ? { ...bridge, ...pick } : bridge;
    });
}
