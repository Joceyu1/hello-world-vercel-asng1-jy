import type { Artist } from "./artists";
import { firstGenKpopBoyGroups } from "./first-gen-kpop-boy-groups";
import { firstGenKpopCrossovers } from "./first-gen-kpop-crossovers";
import { firstGenKpopGirlGroups } from "./first-gen-kpop-girl-groups";
import { firstGenKpopRapRnb } from "./first-gen-kpop-rap-rnb";

export const firstGenKpopPlaylistUrl = "https://open.spotify.com/playlist/4IEtPJeTc7hgJPjZxWNd2d";

// Artist pages verified from playlist credits, including short and ambiguous names.
const spotifyArtistUrls: Record<string, string> = {
  "hot": "https://open.spotify.com/artist/5JrfgZAgqAMywJpLpJM0eS",
  "sechs-kies": "https://open.spotify.com/artist/6uRyNreOHUvWPNGnKfIo27",
  "shinhwa": "https://open.spotify.com/artist/0jVvkFPa6YbFXQ3Qmhita0",
  "god": "https://open.spotify.com/artist/7h3uRR9CdZGjnAY9stn0es",
  "nrg": "https://open.spotify.com/artist/7xrfnodwPKuIxS9JuUECaf",
  "click-b": "https://open.spotify.com/artist/2kOGSFThgEzPEjL4fFB25w",
  "taesaja": "https://open.spotify.com/artist/18rjQLv66TaLhZSVYQu9Jh",
  "un": "https://open.spotify.com/artist/2k3wogLJyPnkEpb2pn3GLk",
  "5tion": "https://open.spotify.com/artist/6MJCgDOw7EfTJJtKPHXAcD",
  "d-bace": "https://open.spotify.com/artist/7qMtPIQVPY9qkE0bacjiCo",
  "f-iv": "https://open.spotify.com/artist/6Uh3lwV2rdYQ6uueBG1yA6",
  "idol": "https://open.spotify.com/artist/6JpkAWI44s0IyRdPRObOlt",
  "fin-kl": "https://open.spotify.com/artist/2aRLyjYp7WPr4EkjkI1gvS",
  "ses": "https://open.spotify.com/artist/61HUG80Xma4rnXsqfZkzeM",
  "baby-vox": "https://open.spotify.com/artist/7H5LMtjHqkyH4U8dpLR4lo",
  "diva": "https://open.spotify.com/artist/0CI6MkDddUbiuI8T7V5ZcF",
  "chakra": "https://open.spotify.com/artist/1nYWcbI25njJq52SxHercb",
  "bb": "https://open.spotify.com/artist/2fdwPdFrxlIm0jVKHVnxbX",
  "ttma": "https://open.spotify.com/artist/4NfrRolOhob3WO6tF403ep",
  "circle": "https://open.spotify.com/artist/3FFAmJSdFim6FnBMV7rpCX",
  "to-ya": "https://open.spotify.com/artist/65ICnb1n7btePNL6KxufXf",
  "o-24": "https://open.spotify.com/artist/0cwBXoBCDySTpgZPmLnNM6",
  "deux": "https://open.spotify.com/artist/64RfnYDHtR3ZaLdtxAjPDA",
  "roo-ra": "https://open.spotify.com/artist/7bb3cdFh1kkHdopjeJRgca",
  "young-turks-club": "https://open.spotify.com/artist/6IbJD9PQK5n7etiYsu0fi7",
  "up": "https://open.spotify.com/artist/1gjzJCtXM9MERO7IyUNLUN",
  "clon": "https://open.spotify.com/artist/3IvJqVgapy3AMUBmVGrvag",
  "koyote": "https://open.spotify.com/artist/0QNzgimIjJDcLFLFhnG6M9",
  "s-sharp": "https://open.spotify.com/artist/4IQMpwDgwfxBhZPhiBq3I4",
  "space-a": "https://open.spotify.com/artist/5TMZPKsvsx21rtdMeTElUL",
  "r-ef": "https://open.spotify.com/artist/7cZr14W0dKCGk0elwfecak",
  "noise": "https://open.spotify.com/artist/1zca6J0gpXqOW7i7xkdQr4",
  "goofy": "https://open.spotify.com/artist/4kmE4cLvCDs9tBY18fwXs1",
  "y2k": "https://open.spotify.com/artist/7GYXNTimKh0sIDC0xTFfHL",
  "seo-taiji-and-boys": "https://open.spotify.com/artist/52Gsa9Zypqztm2DeNkQfCm",
  "uptown": "https://open.spotify.com/artist/2k9HHCIZFoVeZcImqhy0cL",
  "honey-family": "https://open.spotify.com/artist/0Wv8nB1Ld3I7SdxKeHkxmX",
  "people-crew": "https://open.spotify.com/artist/1F5mIYDJ2N8hAUJCPFGOcJ",
  "jinusean": "https://open.spotify.com/artist/4WItSECPefckW11qSnZXyv",
  "dj-doc": "https://open.spotify.com/artist/3kDgt4vVKGTLmtC3FkOwWF",
  "drunken-tiger": "https://open.spotify.com/artist/1kcYSWblYWOOMVOPNgbMYI",
  "x-teen": "https://open.spotify.com/artist/3NeHOaTBuTd8PSf6uYI2ph",
  "solid": "https://open.spotify.com/artist/5QxwwdnZNkIl7AyFEPZxX5",
  "fly-to-the-sky": "https://open.spotify.com/artist/4Va11kshAHkYONJgZqhi0C",
};

export const firstGenKpopArtists: Artist[] = [
  ...firstGenKpopBoyGroups,
  ...firstGenKpopGirlGroups,
  ...firstGenKpopCrossovers,
  ...firstGenKpopRapRnb,
].map((artist) => ({ ...artist, spotifyArtistUrl: spotifyArtistUrls[artist.id] }));
