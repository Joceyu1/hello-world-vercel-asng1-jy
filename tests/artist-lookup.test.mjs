import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

function compile(path) {
  return ts.transpileModule(
    readFileSync(new URL(path, import.meta.url), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
}

const lookupSource = compile("../lib/music/artist-lookup.ts");
const routeSource = compile("../app/api/artist-lookup/route.ts");
const matchGenreSource = compile("../lib/music/match-genres.ts");

const firstId = "11111111-1111-1111-1111-111111111111";
const secondId = "22222222-2222-2222-2222-222222222222";

function harness(fetch) {
  let now = 0;
  const DateMock = { now: () => now };
  function load(source, imports) {
    const exports = {};
    new Function("require", "exports", "fetch", "Date", source)(
      (name) => {
        assert.ok(Object.hasOwn(imports, name), `Unexpected import: ${name}`);
        return imports[name];
      },
      exports,
      fetch,
      DateMock,
    );
    return exports;
  }
  const matchGenres = load(matchGenreSource, {});
  const artistLookup = load(lookupSource, {
    "server-only": {},
    "./match-genres": matchGenres,
  });
  const { GET } = load(routeSource, {
    "@/lib/music/artist-lookup": artistLookup,
    "@/lib/music/match-genres": matchGenres,
  });
  return {
    get(q) {
      const url = new URL("https://side-b.example/api/artist-lookup");
      url.searchParams.set("q", q);
      return GET(new Request(url));
    },
    advance(ms) {
      now += ms;
    },
  };
}

test("MusicBrainz requires exact names or aliases and returns distinct credited identities", async () => {
  const typedName = 'Example "Star"';
  const provider = harness(async (url, options) => {
    assert.equal(url.hostname, "musicbrainz.org");
    assert.equal(url.pathname, "/ws/2/artist/");
    assert.equal(
      url.searchParams.get("query"),
      'artist:"Example \\"Star\\"" OR alias:"Example \\"Star\\""',
    );
    assert.match(
      options.headers["User-Agent"],
      /SIDE-B.+https:\/\/hello-world-vercel-asng1-jy\.vercel\.app/,
    );
    assert.ok(options.signal instanceof AbortSignal);
    assert.ok(options.next.revalidate > 0);
    return Response.json({
      artists: [
        {
          id: firstId,
          name: "Example Stars",
          aliases: [{ name: typedName }],
          disambiguation: "London duo",
          tags: [
            { name: "pop", count: 2 },
            { name: "rock", count: 0 },
          ],
        },
        {
          id: secondId,
          name: "Example Star",
          area: { name: "Seoul" },
          type: "Group",
          genres: [{ name: "r&b" }],
        },
        {
          id: "33333333-3333-3333-3333-333333333333",
          name: "Example Star Tribute",
          tags: [{ name: "pop", count: 3 }],
        },
      ],
    });
  });

  const response = await provider.get(typedName);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    issue: null,
    candidates: [
      {
        name: "Example Stars",
        detail: "London duo",
        genres: ["pop"],
        source: "MusicBrainz",
        sourceUrl: `https://musicbrainz.org/artist/${firstId}`,
      },
      {
        name: "Example Star",
        detail: "Group · Seoul",
        genres: ["r&b"],
        source: "MusicBrainz",
        sourceUrl: `https://musicbrainz.org/artist/${secondId}`,
      },
    ],
  });
});

test("Apple Music is a fallback for true metadata gaps and ignores unrelated artists", async () => {
  const calls = [];
  const provider = harness(async (url) => {
    calls.push(url.hostname);
    if (url.hostname === "musicbrainz.org") {
      return Response.json({
        artists: [
          { id: firstId, name: "New Artist", tags: [{ name: "spoken word" }] },
        ],
      });
    }
    assert.equal(url.searchParams.get("term"), "New Artist");
    assert.equal(url.searchParams.get("entity"), "musicArtist");
    return Response.json({
      results: [
        {
          artistId: 300,
          artistName: "New Artist cover band",
          primaryGenreName: "Pop",
        },
        {
          artistId: 301,
          artistName: "New Artist",
          primaryGenreName: "R&B",
          artistLinkUrl: "https://music.apple.com/us/artist/new-artist/301",
        },
      ],
    });
  });

  const response = await provider.get("New Artist");
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.issue, null);
  assert.deepEqual(calls, ["musicbrainz.org", "itunes.apple.com"]);
  assert.deepEqual(result.candidates, [
    {
      name: "New Artist",
      detail: "R&B",
      genres: ["R&B"],
      source: "Apple Music",
      sourceUrl: "https://music.apple.com/us/artist/new-artist/301",
    },
  ]);
});

test("absence, unsupported genres, and provider outages are distinguishable", async () => {
  const absent = harness(async (url) =>
    Response.json(
      url.hostname === "musicbrainz.org" ? { artists: [] } : { results: [] },
    ),
  );
  const missingResponse = await absent.get("Missing artist");
  assert.equal(missingResponse.status, 200);
  assert.deepEqual(await missingResponse.json(), {
    candidates: [],
    issue: "not-found",
  });

  const unsupported = harness(async (url) =>
    Response.json(
      url.hostname === "musicbrainz.org"
        ? {
            artists: [
              {
                id: firstId,
                name: "Known artist",
                tags: [{ name: "classical" }],
              },
            ],
          }
        : { results: [] },
    ),
  );
  const unsupportedResponse = await unsupported.get("Known artist");
  assert.equal(unsupportedResponse.status, 200);
  const result = await unsupportedResponse.json();
  assert.equal(result.issue, "unsupported");
  assert.deepEqual(result.candidates[0].genres, ["classical"]);

  const outage = harness(async () => {
    throw new Error("Provider request failed");
  });
  const outageResponse = await outage.get("Any artist");
  assert.equal(outageResponse.status, 503);
  assert.deepEqual(await outageResponse.json(), {
    candidates: [],
    issue: "unavailable",
  });
});

test("warm instances pace each provider and avoid network calls for invalid queries", async () => {
  const calls = [];
  const provider = harness(async (url) => {
    calls.push(url.hostname);
    if (url.hostname === "musicbrainz.org") {
      const name = url.searchParams.get("query").match(/^artist:"([^"]+)"/)[1];
      return Response.json({
        artists: [{ id: firstId, name, tags: [{ name: "pop", count: 2 }] }],
      });
    }
    return Response.json({
      results: [
        {
          artistId: 300,
          artistName: url.searchParams.get("term"),
          primaryGenreName: "Pop",
        },
      ],
    });
  });

  for (const value of ["", " ", "A".repeat(101), "Artists\nTogether"]) {
    const response = await provider.get(value);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      candidates: [],
      issue: "invalid-query",
    });
  }
  assert.deepEqual(calls, []);
  assert.equal(
    (await (await provider.get("One")).json()).candidates[0].source,
    "MusicBrainz",
  );
  provider.advance(999);
  assert.equal(
    (await (await provider.get("Two")).json()).candidates[0].source,
    "Apple Music",
  );
  assert.equal((await provider.get("Three")).status, 503);
  provider.advance(1);
  assert.equal(
    (await (await provider.get("Four")).json()).candidates[0].source,
    "MusicBrainz",
  );
  assert.deepEqual(calls, [
    "musicbrainz.org",
    "itunes.apple.com",
    "musicbrainz.org",
  ]);
});
