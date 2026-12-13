import {
  lookupArtist,
  type ArtistLookupResult,
} from "@/lib/music/artist-lookup";
import { normalizeArtistName } from "@/lib/music/match-genres";

export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (name.length > 100 || !normalizeArtistName(name) || /\p{Cc}/u.test(name)) {
    return Response.json(
      { candidates: [], issue: "invalid-query" } satisfies ArtistLookupResult,
      {
        status: 400,
      },
    );
  }

  const result = await lookupArtist(name);
  const unavailable = result.issue === "unavailable";
  return Response.json(result, {
    status: unavailable ? 503 : 200,
    headers: {
      "Cache-Control": unavailable
        ? "no-store"
        : "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
