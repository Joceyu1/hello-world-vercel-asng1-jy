# SIDE B

A 90s music discovery club with a graffiti-and-alleyway visual identity inspired by NYC, Los Angeles, and Atlanta street culture. The collection spans hip hop, new jack swing, R&B, pop, dance-pop, rock, Europop, techno, rave, Eurodance, and Eurobeat / Hi-NRG, with early-2000s favorites alongside 90s records. The AI studio turns an artist, mood, and city scene into an original short mixtape liner note. Listeners signed in with a verified `@columbia.edu` Google account can create notes and cast one upvote or downvote per note. Browsing stays public.

The street edition uses original photographic-style scene artwork, overlapping photo prints, wheatpasted flyer cards, textured paper, and hand-lettered headings. Its visual references include H.O.T., TLC, EYC, Bobby Brown, and L.A. Boyz music-video styling. Street-scene images are clearly identified as generated fictional environments; provenance is recorded in `public/images/README.md`.

## Product decisions

- **A reason to return:** a daily track rotation, new community notes, and crowd favorites. Artist biographies and curated essentials give each AI note real musical context. The public collection includes UK and Irish pop acts from the shared Spotify playlist and a Europop section. The studio uses the 40 artists supported by the database. L.A. Boyz uses the user's requested selections plus additional songs checked against published album and compilation tracklists.
- **A reason to share:** public notes have a clear title, a recognizable musical inspiration, and a NYC scene. Anyone can browse; authentication is reserved for creating and voting.
- **Beyond a generic caption generator:** constrained creative inputs make results relevant to a student’s actual weekend. Visible prompts explain how a note was made. A limited daily generation budget and one editable ballot per listener per note favor thoughtful contributions over spam. Listeners can switch their own vote after casting it.
- **Deliberate scope:** AI-generated text, not fake tracks or invented event listings. No artist impersonation or copied lyrics. Songs are hand-picked essentials with Spotify search links, not Spotify API results or popularity rankings. L.A. Boyz uses YouTube search links because the user identified those recordings as YouTube-only. Some later 90s favorites accompany the early-90s roots.

## Local development

Use the existing checkout; no worktree is needed. Validated with Node 24.19.0/npm 11.9.0. Next.js requires Node >=20.9.

```sh
npm ci
cp .env.example .env.local
# Fill in values securely; never commit .env.local.
npm run dev
```

Without Supabase settings the catalog still runs, while account and community features display honest unavailable states. No fake generations or vote counts are seeded. Display fonts (Anton, Permanent Marker, and Space Mono) are bundled from Fontsource; runtime Google Fonts access is unnecessary. Street-scene images are bundled locally and served through Next.js image optimization.

Artist cards use artist-specific photographs and clearly labeled sleeve images, replacing the repeated street scenery and vinyl overlays. Captions identify individual members when a photograph does not show the whole group. Source links, photographer credits, and verified Creative Commons/public-domain terms accompany the Commons photographs; no license is invented for album artwork. Photos may show later performances, not early-90s archival scenes. Twenty-four primary Commons photographs and a Stanley Huang fallback are bundled locally. Five sleeve images are sourced from the Apple Music catalog CDN; L.A. Boyz uses the user's supplied 8days/Mediacorp trio-photo URL, with the explicitly captioned member portrait as fallback. Their publisher URLs are narrowly allowed by Next.js image optimization. Missing images display an explicit unavailable state.

Source and attribution records live in `lib/music/artist-photos.ts`; `public/images/artists/README.md` records provenance. Public photo and discography research works in this cloud environment with Node 24's supported `NODE_USE_ENV_PROXY=1`, which honors the platform HTTP/HTTPS proxy. All five Apple Music sleeve images loaded in the production browser check. The supplied L.A. Boyz trio-photo request still returned proxy HTTP 403 here; its bundled Stanley Huang fallback loaded with the correct caption and credit. Research and image-CDN domains were saved in the environment configuration draft for review; saving does not apply or publish those settings. Production Vercel uses its own networking; no photo API key is required.

## Supabase setup

The classic pop-group expansion adds *NSYNC, Destiny's Child, Backstreet Boys,
Westlife, Spice Girls, Take That, Boyzone, 98 Degrees, All Saints, and S Club 7.
The new Pop tab contains eight groups; the two R&B additions appear in R&B.
Search also recognizes BSB, N Sync, 98°, and S Club. See
[catalog sources and activation](docs/catalog-pop-groups.md) for verified
track-list sources, image provenance, and the one-time studio upgrade.

The selected project is `https://qrgjqpdvvbwmjpthpmlo.supabase.co`. The existing Assignment #3 tables must be present: `profiles` with `id`, name columns, and `avatar_path`; and `class_schedule`. The application uses `first_name` and `last_name`. Migration 001 also accepts the legacy `firstname` and `lastname` spellings and renames them while preserving existing values and constraints. It rejects missing or duplicate name columns rather than guessing which data to use. Profile provisioning supplies empty names for new/missing profiles, including schemas with `NOT NULL` name columns; the profile page asks the user to complete them. Additional required columns or nonempty-name checks need inspection before setup. No live database connection or administrative credential was available during implementation.

1. Review and apply the SQL files in `supabase/migrations` in filename order using Supabase SQL Editor or your existing migrations workflow. If `202610070001_side_b.sql` already ran, apply only the new `202610070002_expanded_catalog.sql`: it widens the allowed artist IDs to all 30 while preserving existing generations and RLS. Both migrations are transactional and intentionally have no destructive data resets.
   Existing installations must also apply `202610140001_columbia_google_access.sql` after migration 002. This enforces Columbia eligibility for private profiles, avatars, ballots, and service-role generation reservations without deleting existing users, notes, or votes. Applying code alone does not apply database policies.
   After migration 003, review and apply `202610210002_change_own_vote.sql` to allow eligible listeners to update only their own ballot value on published notes. Apply it before deploying the vote-change action/UI; the migration preserves existing ballots and eligibility rules.
   The pop-group expansion additionally needs `202611110001_pop_groups.sql` to permit AI notes inspired by the ten new groups. It checks the previous whitelist and widens only that constraint; existing notes, votes, grants, and policies are preserved. Catalog browsing and external music links do not depend on this database change.
   If Table Editor shows only `class_schedule` and `profiles`, the SIDE B tables have not been created in that project. Open **SQL Editor → New query**, copy and run the complete `202610070001_side_b.sql`, then run `202610070002_expanded_catalog.sql` in a second query. Refresh Table Editor; `generations` and `votes` should appear. Stop on an SQL error and resolve it before running the next file. A GitHub push or Vercel deployment does not execute these files in Supabase.
2. Configure Google authentication. In Supabase Authentication URL Configuration, allow the development callback and the exact Vercel `/auth/callback` URL. Enable the Google provider with its OAuth credentials; retain the existing provider configuration if already working.
3. Add these values to `.env.local` and the Vercel project’s applicable environments:

| Variable                               | Purpose                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Project URL above                                                               |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public Supabase publishable key (legacy anon key also works)                    |
| `SUPABASE_SERVICE_ROLE_KEY`            | Server-only Supabase service role/secret key for AI reservation and publication |
| `GEMINI_API_KEY`                       | Server-only Gemini API key from Google AI Studio                                |
| `GEMINI_MODEL`                         | Optional supported Gemini model; defaults to `gemini-3.5-flash-lite`             |

Keep service role and Gemini keys server-only; never add a `NEXT_PUBLIC_` prefix. Set public variables before building, because Next.js embeds them in the browser bundle. No Spotify credential is needed for the curated search links. Restricted environments need `qrgjqpdvvbwmjpthpmlo.supabase.co` and `generativelanguage.googleapis.com` allowed; npm installation needs `registry.npmjs.org`.

The default uses `gemini-3.5-flash-lite` with `thinkingLevel: "MINIMAL"` for short liner notes. [Google describes Flash-Lite as its fastest, lowest-cost model in this family](https://github.com/google-gemini/cookbook), and its [generateContent reference](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Get_started_Generate_Content.ipynb) documents structured JSON and minimal thinking for this model. No `GEMINI_MODEL` variable is required in Vercel. Explicit Gemini 2.5 Flash overrides retain their legacy controls; other overrides use model defaults. Structured JSON output is still validated before publication. Model availability and latency for the deployment's key need a live check.

### Columbia Google access

Only confirmed, exact `@columbia.edu` addresses with a matching Google identity whose provider email is verified may sign in or use protected features. Subdomains (including alumni addresses), lookalike domains, unverified identities, non-Google providers, and editable `user_metadata` claims do not qualify. Google sign-in uses `prompt=select_account` without a hosted-domain (`hd`) hint so personal and other-domain accounts can appear in the chooser; the callback verifies the authoritative `auth.getUser()` record after exchanging the code and signs rejected sessions out locally before redirecting to the styled `/access-denied` page. That page explains the restriction and links to retry with a Columbia Google account or continue public browsing. Existing ineligible sessions visiting `/profile` or `/members` also redirect there; signed-out visitors still go to `/login`.

The same check runs on every protected page and generation/voting action, so an existing personal-account session cannot bypass the restriction. Such sessions see public browsing as guests. Migration 003 reads current `auth.users` and `auth.identities` records through a narrowly scoped security-definer helper, rather than trusting JWT email or editable metadata. Restrictive policies gate profiles, avatars and ballots even alongside legacy permissive policies. The service-role reservation function also checks its target user because that role bypasses RLS. Browser generation writes remain forbidden; published notes and aggregate totals stay readable to everyone. Existing content is preserved.

Apply the new migration in Supabase before treating the restriction as deployed. No live Supabase administrative access is configured in this cloud environment, so local migration tests do not prove production enforcement. After applying it, test a verified Columbia Google account, a personal Google account (including a session created before deployment), an unverified/non-Google identity, direct REST vote/profile/avatar requests, and signed-out public browsing. Rejected OAuth users may still have an Auth record created by Supabase before the application callback denies access; that record grants no protected application access. Keep non-Google login providers disabled in Supabase for this application.

### Data and security

- `generations` stores the **full prompt**, artist/mood/scene, model, original title and caption, creator, timestamp, and pending/published/failed status. Only published notes and non-identifying columns are public. Only the trusted server can reserve or publish AI output; browser-created fake generations are rejected.
- The server verifies the cookie session with `auth.getUser()` before using administrative database access. Reservations are serialized per user with a transaction-level advisory lock and limited to five attempts per UTC day. Failed/time-out attempts count toward this limit, preventing repeated expensive retries. Interrupted pending rows remain private and also count.
- The studio explains that failed requests count before submission. Its daily-limit message shows the next midnight-UTC reset in New York time, including the date and daylight-saving-aware zone abbreviation.
- `votes` stores one row per note/listener containing +1/-1. Eligible listeners can switch their own vote; only `value` is updateable, so ballot owner, note, ID, and creation time stay fixed. RLS checks the authenticated owner, verified Columbia Google identity, and published note for both insert and update. The unique constraint still prevents duplicate ballots. No client DELETE grant exists. Voters can read only their own ballots; the aggregate function exposes totals without voter IDs.
- `profiles` is owner-only for reads and edits, with column-level update grants. A server trigger provisions new profiles and backfills missing ones. Avatar paths must be the owner’s `<user-id>/avatar` path.
- The `avatars` bucket becomes private with type/size limits. A restrictive storage guard prevents earlier broad storage policies from exposing another user’s avatar. Owners can upload, update, and sign their own files.
- `class_schedule` remains publicly readable and becomes client read-only, preserving the old schedule capability.
- RLS is enabled for **all existing public tables**. Known application tables get explicit policies. Unknown tables retain existing policies; inspect their policies and existing views/functions in the live database before claiming the whole database has been audited. Profile provisioning writes `id` and blank names; review any other required columns, nonempty-name checks, or existing triggers first.

Prompt text is public after publication. The studio tells users not to include personal details. The service-role credential bypasses RLS by design; keep it scoped to the server module and never return it to a client.

### Browser-visible Supabase integration

The community wall renders its initial feed on the server, then refreshes published notes and vote totals directly through the Supabase browser client on mount and after a generation/voting Server Action refreshes the page. Open DevTools → Network → Fetch/XHR, then reload the home page. With the public Supabase variables configured, look for `/rest/v1/generations?select=...` and, when notes exist, `/rest/v1/rpc/vote_totals`. Eligible signed-in listeners also fetch only their own `/rest/v1/votes` rows. Responses contain the actual database results; no demo notes are inserted. Existing RLS and public-column grants enforce access, including for non-Columbia sessions.

The browser uses only the public publishable key and the listener's session. AI requests, generation reservations/publication, and vote submission remain server actions; no Gemini or service-role key is exposed. This change needs no new database migration. Local browser transport checks use an isolated HTTP fixture, not the live database.

### Genre tabs, listening services, and voting discovery

The blue genre strip is interactive: choose a browser-style tab to jump to the collection filtered to that genre. The collection's tabs share the same selection, show artist counts, and support Left/Right/Home/End keyboard navigation with Enter/Space to activate. All sounds shows the full artist grid without genre introductions. Selecting an individual genre shows its introduction, describing the sound's roots and listening cues before its artists. Search narrows the selected view to matching artists or songs. Each artist has an expandable essentials list plus a Last.fm discography link. Artist cards also offer Apple Music and Spotify artist-name searches, except L.A. Boyz, whose existing artist and YouTube track links are retained. These searches do not claim a verified artist profile or regional catalog availability. This curated list is not a complete album discography.

Find your ’90s match connects modern genres to their 1990s counterparts. Search for a current artist or browse by genre. Curated matches explain what the two artists have in common and give you a starter track. For artists outside the curated list, the search uses MusicBrainz and Apple Music metadata to suggest a genre match and credits the source. The genre browser remains available when a search cannot find a reliable match.

The catalog's Europop tab includes A*Teens, Ace of Base, Vengaboys, Aqua, and other groups. The Pop tab links to the UK-Pop playlist and labels early-2000s additions such as Blue and Liberty X. The UK pop, Europop, and newer R&B catalog cards show credited release sleeves linked to Spotify.

The First-gen K-pop collection gathers early Korean groups and their precursors from [1st Generation Bops](https://open.spotify.com/playlist/4IEtPJeTc7hgJPjZxWNd2d). The same artists appear under their primary genre, with credited release sleeves, verified Spotify artist pages, and Hangul or English search aliases.

Every song and the daily pick offer the existing Spotify or YouTube link alongside Apple Music and Last.fm search/discovery links. Playback and catalog availability depend on each external service; Last.fm is for discovery and is not a promise of full-track streaming. No music-service API credentials are required. The existing L.A. Boyz YouTube links are retained.

The AI Mixtape Studio sits immediately after the hero/genre tabs, followed directly by the community wall so listeners encounter note creation before rating. The moodboard and full artist catalog follow the wall. The header and hero link directly to ratings. These votes still rate community AI liner notes, with the existing Columbia sign-in requirement, one ballot per note, persistence, and RLS.

### Loading and action feedback

Google sign-in, note generation, vote saves, profile/photo updates, and sign-out
show visible spinners and descriptive pending messages while their requests are
active. Controls prevent duplicate submissions, and completed actions show
confirmation or a recoverable error. Returning from Google with browser Back
restores the sign-in button.

Route navigation uses a loading skeleton. The community wall keeps already-loaded
notes visible during refresh, shows note placeholders while an empty feed loads,
and displays an empty or unavailable state only after that request settles.
Artist photos have loading placeholders that clear on load or an unavailable
fallback. The indicators use polite screen-reader announcements and respect
reduced-motion preferences. They follow actual request state, without fabricated
progress percentages or extra wait timers.

## Validation

```sh
npm run lint
npm test
npm run build
npm run start
```

`npm test` covers input/output validation and applies the actual SQL migrations in order to an isolated PostgreSQL-compatible PGlite fixture. Catalog expansion tests check that existing rows survive, all 40 studio artist IDs work, and public-only catalog additions stay outside studio validation. Recommendation tests check the genre groups and each match's starter track. Server-action tests also verify authentication before administrative access, server-resolved ownership, exact prompt/output persistence, and private failure cleanup. Its security checks include unauthenticated/forged voting, duplicate ballots, private identities, pending visibility, quota exhaustion, owner-only profiles, legacy schedule access, and private avatars even under an old broad policy. These validate logic against documented fixtures, not the remote project's current schema.

Production browser checks verified 30 artists, 300 music links (290 Spotify and ten YouTube searches), all seven genre filters, searches/empty results, track disclosures, source credits, keyboard focus, guest studio restrictions, and profile-to-login redirects. All 30 cards displayed usable artist imagery, including the explicitly captioned L.A. Boyz fallback. Layouts at 320, 390, 541, 768, and 1440 pixels had no horizontal overflow. Live Supabase authentication, Gemini generation, and Vercel deployment remain unverified here.

After applying the live migration and credentials, complete these required checks:

1. In Incognito, browse the collection; `/profile` and `/members` redirect to login. Server actions and direct Supabase requests must reject unauthenticated mutations.
2. Sign in with Google, finish your profile, and publish a note. Reload: title, caption, full prompt, and model persist. The prompt contains the selected artist, mood, scene, and optional idea.
3. Upvote a published note, reload, then switch to a downvote and reload again. Confirm one ballot persists, the original upvote is removed, the downvote appears, and the score changes by two. Switch back and verify the reverse. Repeat the same value and confirm no extra ballot appears. Direct duplicate INSERT requests must still fail; authorized updates affect only the existing ballot value.
4. Use a second account to verify it cannot read or change the first account’s vote/profile/avatar, edit its profile, or cast a ballot as that user. Reject vote owner/note/ID/time rewrites, delete requests, unpublished targets, and non-Columbia Google sessions.
5. Verify six generation attempts exhaust the five-attempt daily budget and failed reservations never appear publicly.
6. Audit unknown tables/policies and any pre-existing public views or security-definer functions. The SQL cannot infer policies for undiscovered features.

Successful live generation, persisted voting, and two-account RLS checks still require verification against the deployed app; local checks do not establish those outcomes.

If Gemini rejects a generation request, the studio now shows a plain explanation and a safe `AI-<HTTP status>-<provider code>` reference. The matching Vercel runtime log starts with `[SIDE B] Gemini request rejected` and contains only the HTTP status, model, and recognized status/reason codes. Raw provider messages, metadata, prompts, and credentials are excluded from both the message and log. Authentication, model availability, account setup, quota, and service failures have different explanations. Whitespace around the Gemini key or model is trimmed; no credentials are sent in URL query strings.

For an HTTP 503 service outage, the server retries the same Gemini request after one and two seconds, at most three provider requests for one studio submission. All attempts share one 45-second deadline and one database reservation; only validated successful output is published. Authentication, quota, missing-model errors, and ambiguous transport failures are not retried. Persistent outages keep the note private and display the final safe reference code. Failed submissions still count toward the five-attempt daily budget. This follows [Google's retry guidance](https://github.com/google-gemini/cookbook/blob/main/quickstarts/Error_handling.ipynb).

The home page declares a 60-second execution limit, which Next.js applies to its Server Actions. This leaves 15 seconds outside the provider deadline for authentication, reservation, saving, failure cleanup, and rendering. The setting fits the 60-second limit of deployments without extended function durations; verify the actual Vercel deployment setting rather than assuming Fluid Compute is enabled. The studio displays a polite pending message and disables inputs while recording. A provider timeout keeps the reservation private and shows `AI-TIMEOUT`; no timeout retries or fabricated notes are published.

## Vercel deployment and submission

Pushing this code to GitHub does not apply the Supabase migration or configure API credentials. A connected Vercel project may automatically deploy a push; verify its actual status before treating the site as updated. No authenticated Vercel deployment-management tools were available in this workspace.

1. Apply and verify the Supabase migration; securely set the variables above in Vercel.
2. Run validation, commit the reviewed changes, and push to the connected GitHub repository.
3. In the Vercel project, open **Settings → Deployment Protection** and disable Vercel Authentication for the applicable deployments. Review any password/trusted-IP protection too; the assignment requires access in Incognito.
4. Deploy the exact commit. Open its deployment detail page, verify the source SHA, and copy that deployment’s generated URL—not the moving production alias or the older assignment URL.
5. Add that exact deployment’s callback URL to Supabase, then test in Incognito and signed in. A new preview hostname needs a matching allowlisted callback. Do not weaken OAuth redirect allowlists unnecessarily.
6. Submit the verified commit-specific URL in your course Submissions section.

## PM feedback

Bring the working collection/studio/wall to the Feedback Group. Ask whether the city scenes are useful, whether the note is something they would share, and whether the voting choice is clear. Record concrete PM feedback, then iterate and redeploy. No feedback session or PM suggestions have occurred in this workspace yet.
