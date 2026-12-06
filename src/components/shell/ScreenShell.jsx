import { homePalette, tokens } from "../../theme/tokens.js";

export const HEROES = {
  movies: "/assets/heroes/movies.webp",
  restaurants: "/assets/heroes/eats.webp",
  grocery: "/assets/heroes/grocery.webp",
  doctor: "/assets/heroes/doctors.webp",
  todo: "/assets/heroes/todo.webp",
  reservations: "/assets/heroes/travel.webp",
  clothing: "/assets/heroes/clothing.webp",
  calc: "/assets/heroes/calc.webp",
  securefolder: "/assets/heroes/secure.webp",
  periodcal: "/assets/heroes/cycle.webp",
  finance: "/assets/heroes/finance.webp",
  settings: "/assets/heroes/settings.webp",
  family: "/assets/heroes/settings.webp",
};

export function ScreenHero({ title, subtitle, image, isDark, onBack, action, compact }) {
  const c = homePalette(isDark);
  return (
      <header style={{ position: "relative", color: "#f7f8ff", flexShrink: 0, minHeight: compact ? 132 : 168, overflow: "hidden", background: c.headerSolid }}>
        <img src={image} alt="" loading="lazy" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(16,18,40,0.2) 0%, rgba(16,18,40,0.78) 70%, rgba(16,18,40,0.88) 100%)" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 8, padding: `calc(8px + env(safe-area-inset-top)) 12px ${compact ? 40 : 72}px` }}>
          <button type="button" aria-label="Back" onClick={onBack} style={roundBtn}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <div style={{ flex: 1, minWidth: 0, paddingTop: 6 }}>
            <h1 style={{ margin: 0, fontSize: 28, letterSpacing: "-0.04em", lineHeight: 1.05 }}>{title}</h1>
            {subtitle && <p style={{ margin: "4px 0 0", fontSize: 13, color: "rgba(247,248,255,0.82)" }}>{subtitle}</p>}
          </div>
          {action}
        </div>
        <svg viewBox="0 0 390 110" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: -1, width: "100%", height: compact ? 48 : 84, display: "block" }}>
          <path d="M0 36 C70 36 110 108 200 108 C290 108 330 28 390 40 L390 110 L0 110 Z" fill={c.bg} />
        </svg>
      </header>
  );
}

export function ScreenShell({ children, ...hero }) {
  const c = homePalette(hero.isDark);
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: c.bg, color: c.ink }}>
      <ScreenHero {...hero} />
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", WebkitOverflowScrolling: "touch" }}>{children}</div>
    </div>
  );
}

const roundBtn = {
  minWidth: tokens.tap,
  minHeight: tokens.tap,
  borderRadius: 22,
  border: "1px solid rgba(255,255,255,0.28)",
  background: "rgba(16,18,40,0.35)",
  color: "#fff",
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
};
