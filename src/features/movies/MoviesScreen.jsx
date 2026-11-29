import { useEffect, useRef, useState } from "react";
import { palette, tokens } from "../../theme/tokens.js";
import { Button } from "../../components/ui/Button.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { Input } from "../../components/ui/Input.jsx";
import {
  filterCountries,
  publicShowtimes,
  regionLabel,
  theaterCacheKey,
  THEATER_REGIONS,
} from "./regions.js";
import { theaterMaps, ticketSearch } from "./theaters.js";

const CHOICES = [
  {
    id: "theater",
    title: "Theater",
    subtitle: "Now playing and upcoming, by country",
    glyph: "🎬",
    wash: "linear-gradient(160deg, #3b1224 0%, #9d174d 55%, #fb7185 140%)",
  },
  {
    id: "ott",
    title: "Streaming",
    subtitle: "Global and Indian services, confirmed only",
    glyph: "▶",
    wash: "linear-gradient(160deg, #1b1530 0%, #4c1d95 60%, #a78bfa 140%)",
  },
];

function smoothScroll() {
  if (typeof window === "undefined" || !window.matchMedia) return "smooth";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function SnapCarousel({ isDark, onOpen }) {
  const scroller = useRef(null);
  const [index, setIndex] = useState(0);
  const c = palette(isDark);

  function scrollTo(next) {
    const bounded = Math.max(0, Math.min(CHOICES.length - 1, next));
    const el = scroller.current;
    const child = el?.children?.[bounded];
    child?.scrollIntoView({ behavior: smoothScroll(), inline: "center", block: "nearest" });
    setIndex(bounded);
  }

  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const width = el.clientWidth || 1;
    setIndex(Math.max(0, Math.min(CHOICES.length - 1, Math.round(el.scrollLeft / width))));
  }

  function onKey(event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollTo(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollTo(index - 1);
    }
  }

  return (
    <section aria-roledescription="carousel" aria-label="Theater or streaming" style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: c.textMuted, fontSize: 13 }}>Swipe, or use the arrows</span>
        <div style={{ display: "flex", gap: 8 }}>
          <IconButton label="Previous choice" disabled={index === 0} onClick={() => scrollTo(index - 1)} isDark={isDark}>‹</IconButton>
          <IconButton label="Next choice" disabled={index === CHOICES.length - 1} onClick={() => scrollTo(index + 1)} isDark={isDark}>›</IconButton>
        </div>
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        onKeyDown={onKey}
        onScroll={onScroll}
        style={{
          display: "flex",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          borderRadius: tokens.radius.lg,
          outline: "none",
        }}
      >
        {CHOICES.map((choice) => (
          <div key={choice.id} style={{ flex: "0 0 100%", scrollSnapAlign: "center", scrollSnapStop: "always" }}>
            <button
              type="button"
              onClick={() => onOpen(choice.id)}
              aria-label={`${choice.title}. ${choice.subtitle}. Open`}
              style={{
                width: "100%",
                minHeight: "min(560px, calc(100dvh - 230px))",
                border: "none",
                borderRadius: tokens.radius.lg,
                padding: 28,
                textAlign: "left",
                color: "#fff",
                background: choice.wash,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                boxShadow: c.shadow,
              }}
            >
              <span aria-hidden="true" style={{ fontSize: 64, lineHeight: 1, marginBottom: 18 }}>{choice.glyph}</span>
              <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.04em" }}>{choice.title}</span>
              <span style={{ marginTop: 8, fontSize: 16, lineHeight: 1.4, maxWidth: 260, color: "rgba(255,255,255,0.88)" }}>{choice.subtitle}</span>
            </button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 6 }} role="group" aria-label="Carousel position">
        {CHOICES.map((choice, i) => (
          <button
            key={choice.id}
            type="button"
            aria-label={`Show ${choice.title}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => scrollTo(i)}
            style={{
              minWidth: tokens.tap,
              minHeight: tokens.tap,
              border: "none",
              background: "transparent",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{
              width: i === index ? 22 : 8,
              height: 8,
              borderRadius: 99,
              background: i === index ? c.accent : c.border,
              display: "block",
              transition: "width 160ms ease",
            }} />
          </button>
        ))}
      </div>
    </section>
  );
}

function IconButton({ label, onClick, disabled, children, isDark }) {
  const c = palette(isDark);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      style={{
        minWidth: tokens.tap,
        minHeight: tokens.tap,
        borderRadius: tokens.radius.pill,
        border: `1px solid ${c.border}`,
        background: c.bgElevated,
        color: c.text,
        fontSize: 22,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      {children}
    </button>
  );
}

function BackHeader({ title, subtitle, onBack, isDark, action }) {
  const c = palette(isDark);
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 8, padding: "calc(8px + env(safe-area-inset-top)) 12px 8px" }}>
      <IconButton label="Back" onClick={onBack} isDark={isDark}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
      </IconButton>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{ margin: 0, fontSize: 22, letterSpacing: "-0.03em", color: c.text }}>{title}</h1>
        {subtitle && <p style={{ margin: "2px 0 0", color: c.textMuted, fontSize: 13 }}>{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

function Skeletons({ isDark }) {
  const c = palette(isDark);
  return (
    <div aria-hidden="true" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} style={{ borderRadius: tokens.radius.lg, overflow: "hidden", background: c.bgElevated, border: `1px solid ${c.border}` }}>
          <div style={{ aspectRatio: "2 / 3", background: isDark ? "rgba(255,255,255,0.06)" : "rgba(28,20,36,0.06)" }} />
          <div style={{ padding: 10 }}>
            <div style={{ height: 12, width: "80%", borderRadius: 6, background: isDark ? "rgba(255,255,255,0.08)" : "rgba(28,20,36,0.08)" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function PosterCard({ movie, onOpen, isDark, kicker }) {
  const c = palette(isDark);
  return (
    <button
      type="button"
      onClick={() => onOpen(movie)}
      aria-label={[movie.title, movie.rating ? `rated ${movie.rating}` : null, movie.badge].filter(Boolean).join(", ")}
      style={{
        padding: 0,
        border: `1px solid ${c.border}`,
        background: c.bgElevated,
        borderRadius: tokens.radius.lg,
        overflow: "hidden",
        textAlign: "left",
        color: c.text,
        cursor: "pointer",
        boxShadow: c.shadow,
      }}
    >
      <div style={{ position: "relative", aspectRatio: "2 / 3", background: isDark ? "#241c30" : "#efeaf2" }}>
        {movie.poster
          ? <img src={movie.poster} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: c.textMuted }}>No poster</span>}
        {movie.rating && (
          <span style={{ position: "absolute", top: 8, right: 8, background: "rgba(16,12,22,0.78)", color: "#fff", borderRadius: tokens.radius.pill, padding: "4px 8px", fontSize: 12, fontWeight: 700 }}>
            ★ {movie.rating}
          </span>
        )}
      </div>
      <div style={{ padding: "10px 10px 12px" }}>
        {kicker && <div style={{ fontSize: 11, fontWeight: 700, color: c.accent, marginBottom: 4 }}>{kicker}</div>}
        <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{movie.title}</div>
        <div style={{ marginTop: 4, fontSize: 12, color: c.textMuted }}>{[movie.year, movie.genres].filter(Boolean).join(" · ")}</div>
      </div>
    </button>
  );
}

function BackdropHero({ movie, title, isDark }) {
  const c = palette(isDark);
  if (!movie?.backdrop) return null;
  return (
    <div style={{ position: "relative", height: 168, borderRadius: tokens.radius.lg, overflow: "hidden", marginBottom: 16 }}>
      <img alt="" src={movie.backdrop} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(6px)", transform: "scale(1.08)" }} />
      <div style={{ position: "absolute", inset: 0, background: isDark ? "linear-gradient(180deg, rgba(16,12,22,0.15), rgba(16,12,22,0.82))" : "linear-gradient(180deg, rgba(244,241,246,0.05), rgba(244,241,246,0.88))" }} />
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 14, color: c.text }}>
        <div style={{ fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: c.textMuted }}>In this list</div>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em" }}>{title}</div>
      </div>
    </div>
  );
}

function MovieDetail({ movie, section, isDark, onWatch }) {
  const c = palette(isDark);
  const showtimes = (movie.theaters || []).flatMap((theater) => publicShowtimes(theater));
  return (
    <article style={{ padding: "0 16px 32px" }}>
      <div style={{ position: "relative", borderRadius: tokens.radius.lg, overflow: "hidden", minHeight: 220, marginBottom: 16, background: c.bgElevated }}>
        {movie.backdrop && (
          <img alt="" src={movie.backdrop} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(8px)", transform: "scale(1.08)" }} />
        )}
        <div style={{ position: "absolute", inset: 0, background: isDark ? "rgba(16,12,22,0.55)" : "rgba(244,241,246,0.72)" }} />
        <div style={{ position: "relative", display: "flex", gap: 14, padding: 16, alignItems: "flex-end" }}>
          <div style={{ width: 96, height: 144, borderRadius: 16, overflow: "hidden", flexShrink: 0, background: c.bgElevated }}>
            {movie.poster && <img src={movie.poster} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
              {movie.badge && <Chip isDark={isDark}>{movie.badge}</Chip>}
              {movie.platform && <Chip isDark={isDark}>{movie.platform}</Chip>}
              {movie.rating && <Chip isDark={isDark}>★ {movie.rating}</Chip>}
            </div>
            <h2 style={{ margin: 0, fontSize: 26, letterSpacing: "-0.03em", color: c.text }}>{movie.title}</h2>
            <p style={{ margin: "6px 0 0", color: c.textMuted, fontSize: 13 }}>{[movie.year, movie.genres, movie.runtime].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
      </div>
      {movie.overview && <p style={{ color: c.text, lineHeight: 1.6, fontSize: 15 }}>{movie.overview}</p>}
      {section === "ott" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
          <Button isDark onClick={() => onWatch(movie)}>Watch on {movie.platform || "the web"}</Button>
          {movie.watchLink && (
            <Button isDark variant="ghost" onClick={() => window.open(movie.watchLink, "_blank", "noopener")}>Open in browser</Button>
          )}
        </div>
      )}
      {section !== "ott" && (
        <section style={{ marginTop: 8 }}>
          <h3 style={{ fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: c.textMuted }}>Theaters near you</h3>
          <p style={{ color: c.textFaint, fontSize: 13, lineHeight: 1.5 }}>Pulse lists real theaters. Showtimes stay on the theater’s own site.</p>
          {showtimes.length > 0 && (
            <p style={{ color: c.text }}>{showtimes.join(" · ")}</p>
          )}
          {(movie.theaters || []).length === 0 && <EmptyState isDark={isDark} title="No theaters yet" body="Location is still loading, or none were found nearby." />}
          {(movie.theaters || []).map((theater) => (
            <div key={`${theater.name}-${theater.address || ""}`} style={{ padding: "12px 0", borderBottom: `1px solid ${c.border}` }}>
              <div style={{ fontWeight: 700, color: c.text }}>{theater.name}</div>
              <div style={{ color: c.textMuted, fontSize: 13, marginTop: 2 }}>{[theater.distance, theater.address].filter(Boolean).join(" · ")}</div>
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <Button isDark onClick={() => window.open(ticketSearch(theater, movie.title), "_blank", "noopener")}>Tickets</Button>
                <Button isDark variant="ghost" onClick={() => window.open(theaterMaps(theater), "_blank", "noopener")}>Directions</Button>
              </div>
            </div>
          ))}
        </section>
      )}
    </article>
  );
}

function Chip({ children, isDark }) {
  const c = palette(isDark);
  return (
    <span style={{ background: c.accentSoft, color: c.accent, borderRadius: tokens.radius.pill, padding: "4px 8px", fontSize: 12, fontWeight: 700 }}>
      {children}
    </span>
  );
}

function RegionGrid({ onOpen, isDark }) {
  const c = palette(isDark);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {THEATER_REGIONS.map((region) => (
        <button
          key={region.id}
          type="button"
          onClick={() => onOpen(region.id)}
          aria-label={`${region.label}. ${region.subtitle}`}
          style={{
            minHeight: 168,
            padding: 16,
            borderRadius: tokens.radius.lg,
            border: `1px solid ${c.border}`,
            background: c.bgElevated,
            color: c.text,
            textAlign: "left",
            cursor: "pointer",
            boxShadow: c.shadow,
          }}
        >
          <span aria-hidden="true" style={{ fontSize: 36 }}>{region.flag}</span>
          <div style={{ marginTop: 12, fontSize: 18, fontWeight: 700, letterSpacing: "-0.02em" }}>{region.label}</div>
          <div style={{ marginTop: 4, fontSize: 12, lineHeight: 1.4, color: c.textMuted }}>{region.subtitle}</div>
        </button>
      ))}
    </div>
  );
}

export function MoviesScreen({
  isDark,
  nav,
  onNavigate,
  onBack,
  theaterMovies,
  theaterLoading,
  theaterError,
  onRetryTheater,
  ottMovies,
  ottCategory,
  onOttCategory,
  ottLoading,
  ottError,
  onRetryOtt,
  onWatch,
  city,
  geoLoading,
  theaterCount,
  onRefreshLocation,
}) {
  const c = palette(isDark);
  const [countryQuery, setCountryQuery] = useState("");
  const view = nav?.view || "landing";
  const cacheKey = theaterCacheKey(nav?.region, nav?.country);
  const list = Array.isArray(theaterMovies?.[cacheKey]) ? theaterMovies[cacheKey] : [];
  const failed = cacheKey ? !!theaterError?.[cacheKey] : false;
  const loading = cacheKey ? (!!theaterLoading?.[cacheKey] || (!failed && !Array.isArray(theaterMovies?.[cacheKey]))) : false;
  const streaming = Array.isArray(ottMovies?.[ottCategory]) ? ottMovies[ottCategory] : [];
  const ottPending = !ottError && !Array.isArray(ottMovies?.[ottCategory]);

  useEffect(() => {
    const node = document.querySelector("[data-movies-scroll]");
    if (node) node.scrollTop = 0;
  }, [view, nav?.region, nav?.country, ottCategory]);

  const title = view === "landing" ? "Movies"
    : view === "regions" ? "Theater"
    : view === "countries" ? "Other countries"
    : view === "list" ? regionLabel(nav.region, nav.country)
    : view === "ott" ? "Streaming"
    : "Movie";

  const subtitle = view === "regions"
    ? [city || "Finding you", geoLoading ? "Locating" : null, theaterCount ? `${theaterCount} theaters` : null].filter(Boolean).join(" · ")
    : view === "landing" ? "Theater or streaming"
    : view === "ott" ? "Only services TMDb confirms"
    : null;

  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: c.bg, color: c.text }}>
      <BackHeader
        title={title}
        subtitle={subtitle}
        onBack={onBack}
        isDark={isDark}
        action={view === "regions" ? (
          <IconButton label="Refresh location" onClick={onRefreshLocation} isDark={isDark}>↻</IconButton>
        ) : null}
      />
      <div data-movies-scroll style={{ flex: 1, overflowY: "auto", padding: "4px 16px 28px", WebkitOverflowScrolling: "touch" }}>
        {view === "landing" && (
          <SnapCarousel isDark={isDark} onOpen={(id) => onNavigate(id === "ott" ? { view: "ott", section: "ott" } : { view: "regions", section: "theater" })} />
        )}

        {view === "regions" && (
          <RegionGrid isDark={isDark} onOpen={(region) => onNavigate(region === "other"
            ? { view: "countries", section: "theater", region: "other" }
            : { view: "list", section: "theater", region, country: null })} />
        )}

        {view === "countries" && (
          <>
            <Input isDark label="Country" placeholder="Search" value={countryQuery} onChange={(event) => setCountryQuery(event.target.value)} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
              {filterCountries(countryQuery).map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => onNavigate({ view: "list", section: "theater", region: "other", country: country.code })}
                  style={{
                    minHeight: tokens.tap,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 14px",
                    borderRadius: tokens.radius.md,
                    border: `1px solid ${c.border}`,
                    background: c.bgElevated,
                    color: c.text,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span aria-hidden="true" style={{ fontSize: 22 }}>{country.flag}</span>
                  <span>
                    <span style={{ display: "block", fontWeight: 700 }}>{country.label}</span>
                    <span style={{ display: "block", fontSize: 12, color: c.textMuted }}>{country.languages.join(", ")}</span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {view === "list" && (
          <>
            <BackdropHero movie={list[0]} title={regionLabel(nav.region, nav.country)} isDark={isDark} />
            {loading && <Skeletons isDark={isDark} />}
            {!loading && failed && (
              <EmptyState isDark={isDark} title="Movies didn’t load" body="Check the connection and try again." />
            )}
            {!loading && failed && (
              <div style={{ textAlign: "center" }}>
                <Button isDark onClick={() => onRetryTheater(nav.region, nav.country)}>Try again</Button>
              </div>
            )}
            {!loading && !failed && list.length === 0 && (
              <EmptyState isDark={isDark} title="Nothing in theaters" body="TMDb didn’t return a now-playing or upcoming title for this region." />
            )}
            {!loading && !failed && list.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {list.map((movie) => (
                  <PosterCard
                    key={movie.id}
                    movie={movie}
                    isDark={isDark}
                    kicker={movie.badge}
                    onOpen={(item) => onNavigate({ view: "detail", section: "theater", region: nav.region, country: nav.country, movie: item })}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {view === "ott" && (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              {[{ id: "global", label: "Global" }, { id: "indian", label: "Indian" }].map((category) => {
                const selected = ottCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onOttCategory(category.id)}
                    style={{
                      flex: 1,
                      minHeight: tokens.tap,
                      borderRadius: tokens.radius.pill,
                      border: `1px solid ${selected ? c.accent : c.border}`,
                      background: selected ? c.accent : c.bgElevated,
                      color: selected ? "#fff" : c.text,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {category.label}
                  </button>
                );
              })}
              <IconButton label="Refresh streaming list" isDark={isDark} onClick={onRetryOtt}>↻</IconButton>
            </div>
            <BackdropHero movie={streaming[0]} title={ottCategory === "indian" ? "Indian streaming" : "Global streaming"} isDark={isDark} />
            {(ottLoading || ottPending) && <Skeletons isDark={isDark} />}
            {!ottLoading && !ottPending && ottError && (
              <>
                <EmptyState isDark={isDark} title="Streaming didn’t load" body="Check the connection and try again." />
                <div style={{ textAlign: "center" }}><Button isDark onClick={onRetryOtt}>Try again</Button></div>
              </>
            )}
            {!ottLoading && !ottPending && !ottError && streaming.length === 0 && (
              <EmptyState isDark={isDark} title="No confirmed titles" body="Only movies with a known streaming service are listed." />
            )}
            {!ottLoading && !ottPending && !ottError && streaming.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {streaming.map((movie) => (
                  <PosterCard
                    key={`${ottCategory}-${movie.id}`}
                    movie={movie}
                    isDark={isDark}
                    kicker={movie.platform}
                    onOpen={(item) => onNavigate({ view: "detail", section: "ott", movie: item })}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {view === "detail" && nav.movie && (
          <MovieDetail movie={nav.movie} section={nav.section} isDark={isDark} onWatch={onWatch} />
        )}
      </div>
    </div>
  );
}
