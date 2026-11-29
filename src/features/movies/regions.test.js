import { describe, expect, test } from "vitest";
import {
  displayRating,
  filterCountries,
  isUpcoming,
  movieFitsRegion,
  publicShowtimes,
  theaterCacheKey,
  theaterQuery,
  toDisplayMovie,
} from "./regions.js";

const enUs = { id: 1, original_language: "en", origin_country: ["US"], vote_average: 7.24, vote_count: 120 };
const enUnknown = { id: 2, original_language: "en", title: "Quiet" };
const enGb = { id: 3, original_language: "en", origin_country: ["GB"] };
const hindi = { id: 4, original_language: "hi", origin_country: ["IN"] };
const telugu = { id: 5, original_language: "te" };
const tamil = { id: 6, original_language: "ta" };
const malayalam = { id: 7, original_language: "ml" };
const kannada = { id: 8, original_language: "kn" };
const korean = { id: 9, original_language: "ko", origin_country: ["KR"] };
const french = { id: 10, original_language: "fr", origin_country: ["FR"] };
const japanese = { id: 11, original_language: "ja", production_countries: [{ iso_3166_1: "JP" }] };

describe("movieFitsRegion", () => {
  test("puts English US releases in the United States bucket only", () => {
    expect(movieFitsRegion(enUs, "us")).toBe(true);
    expect(movieFitsRegion(enUnknown, "us")).toBe(true);
    expect(movieFitsRegion(enGb, "us")).toBe(false);
    expect(movieFitsRegion(hindi, "us")).toBe(false);
    expect(movieFitsRegion(korean, "us")).toBe(false);
    expect(movieFitsRegion(french, "us")).toBe(false);
  });

  test("keeps Indian languages together and out of the other buckets", () => {
    for (const movie of [hindi, telugu, tamil, malayalam, kannada]) {
      expect(movieFitsRegion(movie, "indian")).toBe(true);
      expect(movieFitsRegion(movie, "us")).toBe(false);
      expect(movieFitsRegion(movie, "korean")).toBe(false);
      expect(movieFitsRegion(movie, "other", "FR")).toBe(false);
    }
  });

  test("keeps Korean separate from other countries", () => {
    expect(movieFitsRegion(korean, "korean")).toBe(true);
    expect(movieFitsRegion(korean, "other", "JP")).toBe(false);
    expect(movieFitsRegion(japanese, "korean")).toBe(false);
  });

  test("sends everything else to the picked country", () => {
    expect(movieFitsRegion(enGb, "other", "GB")).toBe(true);
    expect(movieFitsRegion(french, "other", "FR")).toBe(true);
    expect(movieFitsRegion(japanese, "other", "JP")).toBe(true);
    expect(movieFitsRegion(french, "other", "JP")).toBe(false);
    expect(movieFitsRegion(enUs, "other", "GB")).toBe(false);
    expect(movieFitsRegion(french, "other", null)).toBe(false);
    expect(theaterQuery("other", "KR")).toBe(null);
  });
});

describe("theater query keys", () => {
  test("builds region and language for each primary choice", () => {
    expect(theaterQuery("us")).toMatchObject({ region: "US", languages: ["en"] });
    expect(theaterQuery("indian").languages).toEqual(["hi", "te", "ta", "ml", "kn"]);
    expect(theaterQuery("korean")).toMatchObject({ region: "KR", languages: ["ko"] });
    expect(theaterCacheKey("other", "FR")).toBe("other:FR");
    expect(theaterCacheKey("other", null)).toBe(null);
    expect(filterCountries("fran").map((country) => country.code)).toEqual(["FR"]);
  });
});

describe("honest ratings and showtimes", () => {
  test("shows a rating only when TMDb has votes", () => {
    expect(displayRating(7.24, 10)).toBe("7.2");
    expect(displayRating(0, 10)).toBe(null);
    expect(displayRating(8, 0)).toBe(null);
    expect(displayRating(null, null)).toBe(null);
    expect(toDisplayMovie(enUs, "now_playing").rating).toBe("7.2");
    expect(toDisplayMovie({ ...enUnknown, vote_average: 0 }, "upcoming").rating).toBe(null);
    expect(toDisplayMovie({ ...enUnknown, release_date: "2026-12-20" }, "now_playing").badge).toBe("Upcoming");
  });

  test("hides placeholder showtimes", () => {
    expect(publicShowtimes({ showTimes: ["7:00 PM"] })).toEqual([]);
    expect(publicShowtimes({ showtimesVerified: true, showTimes: ["7:00 PM", " "] })).toEqual(["7:00 PM"]);
  });

  test("treats a later calendar day as upcoming", () => {
    expect(isUpcoming("2026-12-01", "2026-11-29")).toBe(true);
    expect(isUpcoming("2026-11-29", "2026-11-29")).toBe(false);
    expect(isUpcoming("", "2026-11-29")).toBe(false);
  });
});
