export const INDIAN_LANGUAGES = ["hi", "te", "ta", "ml", "kn"];

export const THEATER_REGIONS = [
  {
    id: "us",
    label: "United States",
    subtitle: "English, now playing and upcoming",
    flag: "🇺🇸",
    languages: ["en"],
    tmdbRegion: "US",
  },
  {
    id: "indian",
    label: "Indian",
    subtitle: "Hindi, Telugu, Tamil, Malayalam, Kannada",
    flag: "🇮🇳",
    languages: INDIAN_LANGUAGES,
    tmdbRegion: "IN",
  },
  {
    id: "korean",
    label: "Korean",
    subtitle: "Korean, now playing and upcoming",
    flag: "🇰🇷",
    languages: ["ko"],
    tmdbRegion: "KR",
  },
  {
    id: "other",
    label: "Other countries",
    subtitle: "Everything outside those three",
    flag: "🌍",
    languages: null,
    tmdbRegion: null,
  },
];

// Countries that used to be their own pills (Britain, France, Japan) live here,
// with a wider set so "everything else" is actually reachable.
export const OTHER_COUNTRIES = [
  { code: "GB", label: "United Kingdom", flag: "🇬🇧", languages: ["en"] },
  { code: "FR", label: "France", flag: "🇫🇷", languages: ["fr"] },
  { code: "JP", label: "Japan", flag: "🇯🇵", languages: ["ja"] },
  { code: "DE", label: "Germany", flag: "🇩🇪", languages: ["de"] },
  { code: "ES", label: "Spain", flag: "🇪🇸", languages: ["es"] },
  { code: "IT", label: "Italy", flag: "🇮🇹", languages: ["it"] },
  { code: "CN", label: "China", flag: "🇨🇳", languages: ["zh"] },
  { code: "HK", label: "Hong Kong", flag: "🇭🇰", languages: ["cn", "zh"] },
  { code: "TW", label: "Taiwan", flag: "🇹🇼", languages: ["zh"] },
  { code: "MX", label: "Mexico", flag: "🇲🇽", languages: ["es"] },
  { code: "BR", label: "Brazil", flag: "🇧🇷", languages: ["pt"] },
  { code: "CA", label: "Canada", flag: "🇨🇦", languages: ["en", "fr"] },
  { code: "AU", label: "Australia", flag: "🇦🇺", languages: ["en"] },
  { code: "NG", label: "Nigeria", flag: "🇳🇬", languages: ["en"] },
  { code: "ZA", label: "South Africa", flag: "🇿🇦", languages: ["en"] },
  { code: "SE", label: "Sweden", flag: "🇸🇪", languages: ["sv"] },
  { code: "NO", label: "Norway", flag: "🇳🇴", languages: ["no", "nb"] },
  { code: "DK", label: "Denmark", flag: "🇩🇰", languages: ["da"] },
  { code: "NL", label: "Netherlands", flag: "🇳🇱", languages: ["nl"] },
  { code: "PL", label: "Poland", flag: "🇵🇱", languages: ["pl"] },
  { code: "TR", label: "Turkey", flag: "🇹🇷", languages: ["tr"] },
  { code: "TH", label: "Thailand", flag: "🇹🇭", languages: ["th"] },
  { code: "ID", label: "Indonesia", flag: "🇮🇩", languages: ["id"] },
  { code: "PH", label: "Philippines", flag: "🇵🇭", languages: ["tl", "fil"] },
  { code: "AE", label: "United Arab Emirates", flag: "🇦🇪", languages: ["ar"] },
  { code: "EG", label: "Egypt", flag: "🇪🇬", languages: ["ar"] },
  { code: "AR", label: "Argentina", flag: "🇦🇷", languages: ["es"] },
];

const GENRE_NAMES = {
  28: "Action", 18: "Drama", 35: "Comedy", 27: "Horror", 878: "Sci-Fi",
  10749: "Romance", 53: "Thriller", 16: "Animation", 12: "Adventure",
  14: "Fantasy", 9648: "Mystery", 10752: "War", 10402: "Music", 37: "Western",
  36: "History", 99: "Documentary", 10751: "Family", 80: "Crime",
};

const POSTER = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w780";

export function languageOf(movie) {
  return String(movie?.original_language || "").toLowerCase();
}

export function originCodes(movie) {
  if (Array.isArray(movie?.origin_country) && movie.origin_country.length) {
    return movie.origin_country.map((code) => String(code).toUpperCase());
  }
  if (Array.isArray(movie?.production_countries)) {
    return movie.production_countries
      .map((entry) => String(entry?.iso_3166_1 || entry || "").toUpperCase())
      .filter(Boolean);
  }
  return [];
}

export function isIndianMovie(movie) {
  return INDIAN_LANGUAGES.includes(languageOf(movie));
}

export function isKoreanMovie(movie) {
  return languageOf(movie) === "ko";
}

export function isUnitedStatesMovie(movie) {
  if (languageOf(movie) !== "en") return false;
  if (isIndianMovie(movie) || isKoreanMovie(movie)) return false;
  const origins = originCodes(movie);
  if (origins.length === 0) return true;
  return origins.includes("US");
}

export function filterCountries(query) {
  const q = String(query || "").trim().toLowerCase();
  const list = OTHER_COUNTRIES;
  if (!q) return list;
  return list.filter((country) => (
    country.label.toLowerCase().includes(q) || country.code.toLowerCase() === q
  ));
}

export function theaterQuery(regionId, countryCode) {
  if (regionId === "other") {
    const country = OTHER_COUNTRIES.find((entry) => entry.code === countryCode);
    if (!country) return null;
    return { region: country.code, languages: country.languages, country };
  }
  const region = THEATER_REGIONS.find((entry) => entry.id === regionId && entry.id !== "other");
  if (!region) return null;
  return { region: region.tmdbRegion, languages: region.languages, country: null };
}

export function theaterCacheKey(regionId, countryCode) {
  const query = theaterQuery(regionId, countryCode);
  if (!query) return null;
  return regionId === "other" ? `other:${query.region}` : regionId;
}

export function movieFitsRegion(movie, regionId, countryCode) {
  if (!movie) return false;
  if (regionId === "us") return isUnitedStatesMovie(movie);
  if (regionId === "indian") return isIndianMovie(movie);
  if (regionId === "korean") return isKoreanMovie(movie);
  if (regionId !== "other") return false;
  const query = theaterQuery("other", countryCode);
  if (!query) return false;
  if (isIndianMovie(movie) || isKoreanMovie(movie)) return false;
  const origins = originCodes(movie);
  if (origins.includes(query.region)) return !isUnitedStatesMovie(movie) || query.region === "US";
  if (origins.length > 0) return false;
  if (languageOf(movie) === "en") return false;
  return query.languages.includes(languageOf(movie));
}

export function displayRating(voteAverage, voteCount) {
  const score = Number(voteAverage);
  if (!Number.isFinite(score) || score <= 0) return null;
  if (voteCount != null) {
    const votes = Number(voteCount);
    if (!Number.isFinite(votes) || votes < 1) return null;
  }
  return score.toFixed(1);
}

export function localISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isUpcoming(releaseDate, today = new Date()) {
  const day = String(releaseDate || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const todayStr = today instanceof Date ? localISODate(today) : String(today).slice(0, 10);
  return day > todayStr;
}

export function isRecentRelease(releaseDate, now = Date.now(), days = 60) {
  if (!releaseDate) return false;
  const t = Date.parse(releaseDate);
  if (Number.isNaN(t)) return false;
  const age = now - t;
  return age >= 0 && age < days * 24 * 60 * 60 * 1000;
}

export function genreLabel(movie) {
  const fromIds = (movie?.genre_ids || []).map((id) => GENRE_NAMES[id]).filter(Boolean);
  const fromObjects = (movie?.genres || []).map((genre) => genre?.name).filter(Boolean);
  const names = fromObjects.length ? fromObjects : fromIds;
  return names.slice(0, 2).join(" · ");
}

export function toDisplayMovie(raw, source) {
  const upcoming = source === "upcoming" || isUpcoming(raw?.release_date);
  const posterPath = raw?.poster_path || "";
  const backdropPath = raw?.backdrop_path || "";
  return {
    id: raw?.id,
    title: raw?.title || raw?.name || "Untitled",
    overview: raw?.overview || "",
    poster: posterPath ? `${POSTER}${posterPath}` : null,
    backdrop: backdropPath ? `${BACKDROP}${backdropPath}` : null,
    rating: displayRating(raw?.vote_average, raw?.vote_count),
    genres: genreLabel(raw),
    year: String(raw?.release_date || "").slice(0, 4),
    runtime: formatRuntime(raw?.runtime),
    badge: upcoming ? "Upcoming" : "Now playing",
    originalLanguage: languageOf(raw),
  };
}

export function formatRuntime(mins) {
  const n = Number(mins);
  if (!Number.isFinite(n) || n <= 0) return "";
  return `${Math.floor(n / 60)}h ${n % 60}m`;
}

// Placeholder times are not showtimes. Only a verified list from the theater is shown.
export function publicShowtimes(theater) {
  if (!theater?.showtimesVerified) return [];
  if (!Array.isArray(theater.showTimes)) return [];
  return theater.showTimes.filter((time) => typeof time === "string" && time.trim());
}

export function regionLabel(regionId, countryCode) {
  if (regionId === "other") {
    return OTHER_COUNTRIES.find((country) => country.code === countryCode)?.label || "Other countries";
  }
  return THEATER_REGIONS.find((region) => region.id === regionId)?.label || "Theater";
}
