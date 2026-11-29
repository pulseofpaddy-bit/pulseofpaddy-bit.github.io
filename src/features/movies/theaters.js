export const THEATER_LINKS = {
  "Emagine Canton": {
    app: "emagine://",
    appStore: "https://apps.apple.com/us/app/emagine-entertainment/id1492652710",
    playStore: "https://play.google.com/store/apps/details?id=com.emagine.entertainment",
    web: "https://www.emagine-entertainment.com/theatres/emagine-canton/",
  },
  "AMC Star Great Lakes 25": {
    app: "amctheatres://",
    appStore: "https://apps.apple.com/us/app/amc-theatres/id378020081",
    playStore: "https://play.google.com/store/apps/details?id=com.amctheatres.android",
    web: "https://www.amctheatres.com/movie-theatres/detroit/amc-star-great-lakes-25",
  },
  "Cinemark Birch Run": {
    app: "cinemark://",
    appStore: "https://apps.apple.com/us/app/cinemark-movies-theaters/id832138101",
    playStore: "https://play.google.com/store/apps/details?id=com.cinemark.mobile",
    web: "https://www.cinemark.com/theatre/cinemark-birch-run",
  },
  "Regal Ann Arbor 20": {
    app: "regmovies://",
    appStore: "https://apps.apple.com/us/app/regal-movies/id393244540",
    playStore: "https://play.google.com/store/apps/details?id=com.regal.android",
    web: "https://www.regmovies.com/theaters/regal-ann-arbor/",
  },
};

export function theaterWeb(theater) {
  return THEATER_LINKS[theater?.name]?.web || theater?.website || "";
}

export function theaterMaps(theater) {
  if (theater?.mapsUrl) return theater.mapsUrl;
  const query = [theater?.name, theater?.address].filter(Boolean).join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || "movie theater")}`;
}

export function ticketSearch(theater, title) {
  const site = theaterWeb(theater);
  if (site) return site;
  return `https://www.google.com/search?q=${encodeURIComponent(`${theater?.name || ""} ${title || ""} tickets`.trim())}`;
}
