import { useMemo, useState } from "react";
import { homePalette, tokens } from "../../theme/tokens.js";
import { canViewHealthLogs } from "../../healthAccess.js";
import { WorldClock } from "./WorldClock.jsx";
import { HomeIcon } from "./HomeIcons.jsx";
import { Sheet } from "../ui/Sheet.jsx";
import { Button } from "../ui/Button.jsx";
import { Input } from "../ui/Input.jsx";
import { completionRatio, localISODate, stripDays } from "./homeDates.js";

const TILES = [
  { key: "movies", label: "Movies", hint: "Theater and streaming" },
  { key: "restaurants", label: "Eats", hint: "Nearby" },
  { key: "grocery", label: "Grocery", hint: "Shared list" },
  { key: "doctor", label: "Doctors", hint: "Visits" },
  { key: "todo", label: "To-Do", hint: "Tasks" },
  { key: "reservations", label: "Travel", hint: "Bookings" },
  { key: "clothing", label: "Clothing", hint: "Wishlist" },
  { key: "calc", label: "Calc", hint: "Tools" },
  { key: "contacts", label: "Contacts", hint: "Directory" },
  { key: "securefolder", label: "Secure", hint: "Vault" },
  { key: "finance", label: "Finance", hint: "Money" },
];

function greeting(date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function firstName(name) {
  const part = String(name || "").trim().split(" ")[0];
  return part || "there";
}

export function HomeScreen({
  isDark,
  onOpen,
  onTheme,
  onSettings,
  secondCountry,
  homeWeather,
  awayWeather,
  me,
  userName,
  groceryPending = 0,
  groceryDone = 0,
  todoPending = 0,
  todoDone = 0,
  events = [],
  onAddGrocery,
  onAddTodo,
  onAddVisit,
}) {
  const c = homePalette(isDark);
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState("grid");
  const [menu, setMenu] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [addKind, setAddKind] = useState("grocery");
  const [draft, setDraft] = useState("");
  const [draftDate, setDraftDate] = useState("");
  const [selectedDay, setSelectedDay] = useState(() => localISODate(new Date()));
  const tiles = useMemo(() => {
    const list = [...TILES];
    if (canViewHealthLogs(me)) list.splice(8, 0, { key: "periodcal", label: "Cycle", hint: "Private" });
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((tile) => `${tile.label} ${tile.hint}`.toLowerCase().includes(q));
  }, [me, query]);
  const days = useMemo(() => stripDays(events, new Date(), 7), [events]);
  const selected = days.find((day) => day.key === selectedDay) || days[0];
  const ratio = completionRatio(groceryDone + todoDone, groceryPending + todoPending);
  const now = new Date();
  const initial = firstName(userName || me?.name).slice(0, 1).toUpperCase();

  function submitAdd() {
    const text = draft.trim();
    if (addKind === "grocery" && text) onAddGrocery?.(text);
    if (addKind === "todo" && text) onAddTodo?.(text, draftDate);
    if (addKind === "doctor" && text && draftDate) onAddVisit?.({ doctorName: text, date: draftDate });
    setDraft("");
    setDraftDate("");
    setAddOpen(false);
  }

  const addReady = addKind === "doctor" ? draft.trim() && draftDate : Boolean(draft.trim());

  return (
    <div style={{ "--pulse-focus": c.focus, minHeight: "100dvh", background: c.bg, color: c.ink }}>
      <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100dvh", display: "flex", flexDirection: "column", position: "relative" }}>
        <header style={{ background: c.header, color: "#f7f8ff", padding: "calc(10px + env(safe-area-inset-top)) 16px 0", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button type="button" aria-label="Pulse home" onClick={() => onOpen(null)} style={iconBtn}>
              <CloudMark />
            </button>
            <button type="button" aria-label="Profile and settings" onClick={onSettings} style={{ ...iconBtn, borderRadius: 999, background: "rgba(255,255,255,0.16)", fontWeight: 800 }}>
              {initial}
            </button>
            <button type="button" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(true)} style={iconBtn}>
              <MenuMark />
            </button>
          </div>
          <style>{"#pulse-home-search::placeholder{color:rgba(255,255,255,.72)}"}</style>
          <label htmlFor="pulse-home-search" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, minHeight: tokens.tap, padding: "0 14px", borderRadius: 18, background: c.search, color: "#fff" }}>
            <SearchMark />
            <input
              id="pulse-home-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search..."
              aria-label="Search home"
              style={{ flex: 1, minHeight: tokens.tap, border: "none", background: "transparent", color: "#fff", outline: "none" }}
            />
          </label>
          <section aria-label="Today" style={{ marginTop: 14, padding: 16, borderRadius: tokens.radius.xl, background: "linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))", border: "1px solid rgba(255,255,255,0.16)", boxShadow: "0 12px 30px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.25)" }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span aria-hidden="true" style={{ width: 54, height: 54, borderRadius: 18, display: "grid", placeItems: "center", background: "linear-gradient(180deg, #8eb6ff, #3a4a9a)", boxShadow: "0 8px 16px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.5)" }}>
                <SunMark />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, opacity: 0.8 }}>{greeting(now)}</div>
                <h1 style={{ margin: 0, fontSize: 28, letterSpacing: "-0.04em", lineHeight: 1.05 }}>{firstName(userName || me?.name)}</h1>
                <div style={{ fontSize: 13, opacity: 0.8, marginTop: 2 }}>{now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <WorldClock secondCountry={secondCountry} homeWeather={homeWeather} awayWeather={awayWeather} isDark tone="onDark" />
            </div>
            <div style={{ marginTop: 12, height: 7, borderRadius: 99, background: "rgba(255,255,255,0.16)", overflow: "hidden" }} aria-hidden="true">
              <div style={{ width: `${Math.round(ratio * 100)}%`, height: "100%", borderRadius: 99, background: `linear-gradient(90deg, ${c.glow}, #fff)`, boxShadow: `0 0 12px ${c.glow}` }} />
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 12, opacity: 0.82 }}>{groceryPending} grocery left · {todoPending} to-dos pending</p>
          </section>
          <svg viewBox="0 0 390 78" preserveAspectRatio="none" aria-hidden="true" style={{ display: "block", width: "calc(100% + 32px)", height: 64, margin: "8px -16px -1px" }}>
            <path d="M0 0 H390 V14 C300 14 270 74 168 74 C86 74 48 28 0 40 Z" fill={c.headerSolid} />
          </svg>
        </header>

        <div style={{ flex: 1, overflowY: "auto", padding: "4px 16px 168px" }}>
          <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, scrollbarWidth: "none" }} aria-label="Upcoming days">
            {days.map((day) => {
              const on = day.key === selected?.key;
              return (
                <button
                  key={day.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSelectedDay(day.key)}
                  style={{
                    flex: "0 0 auto",
                    minWidth: 64,
                    minHeight: tokens.tap,
                    border: "none",
                    borderRadius: 18,
                    background: on ? "linear-gradient(180deg, #4d568f, #22264a)" : c.chip,
                    color: c.chipText,
                    boxShadow: on ? `0 0 16px ${c.glow}` : "none",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ display: "block", fontSize: 16, fontWeight: 800 }}>{day.day}</span>
                  <span style={{ display: "block", fontSize: 10, letterSpacing: "0.06em" }}>{day.month}</span>
                </button>
              );
            })}
          </div>
          {selected?.items?.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, margin: "4px 0 12px" }}>
              {selected.items.map((item) => (
                <button key={item.id} type="button" onClick={() => onOpen(item.tab)} style={{ minHeight: tokens.tap, textAlign: "left", borderRadius: 16, border: `1px solid ${c.glassBorder}`, background: c.glass, color: c.ink, padding: "8px 12px", cursor: "pointer" }}>
                  <span style={{ fontWeight: 700 }}>{item.label}</span>
                  <span style={{ display: "block", fontSize: 12, color: c.muted }}>{item.kind}</span>
                </button>
              ))}
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "8px 0 12px" }}>
            <h2 style={{ margin: 0, fontSize: 14, letterSpacing: "0.04em", color: c.muted }}>Recents</h2>
            <div role="group" aria-label="Layout" style={{ display: "flex", gap: 4 }}>
              <LayoutButton label="Grid" pressed={layout === "grid"} onClick={() => setLayout("grid")} c={c}><GridMark /></LayoutButton>
              <LayoutButton label="List" pressed={layout === "list"} onClick={() => setLayout("list")} c={c}><ListMark /></LayoutButton>
            </div>
          </div>

          {tiles.length === 0 && <p style={{ color: c.muted }}>No matches.</p>}
          {layout === "grid" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 }}>
              {tiles.map((tile) => (
                <div key={tile.key}>
                  <button type="button" aria-label={`${tile.label}. ${tile.hint}`} onClick={() => onOpen(tile.key)} style={tileFace(c)}>
                    <HomeIcon id={tile.key} />
                  </button>
                  <div style={{ marginTop: 8, textAlign: "center", fontWeight: 800, fontSize: 13 }}>{tile.label}</div>
                  <div style={{ textAlign: "center", fontSize: 11, color: c.muted }}>{tile.hint}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {tiles.map((tile) => (
                <button key={tile.key} type="button" onClick={() => onOpen(tile.key)} aria-label={`${tile.label}. ${tile.hint}`} style={{ ...tileFace(c), aspectRatio: "auto", minHeight: 72, display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", width: "100%" }}>
                  <HomeIcon id={tile.key} />
                  <span style={{ textAlign: "left" }}>
                    <span style={{ display: "block", fontWeight: 800 }}>{tile.label}</span>
                    <span style={{ display: "block", fontSize: 12, color: c.muted }}>{tile.hint}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <nav aria-label="Home actions" style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: "calc(14px + env(safe-area-inset-bottom))", width: "min(440px, calc(100% - 28px))", height: 74, borderRadius: 37, background: c.glass, border: `1px solid ${c.glassBorder}`, boxShadow: c.shadow, backdropFilter: "blur(16px)", display: "flex", alignItems: "center", justifyContent: "space-around", zIndex: 40 }}>
          <button type="button" aria-current="page" aria-label="Home" onClick={() => onOpen(null)} style={navBtn(c)}><HomeMark /></button>
          <button type="button" aria-label="Quick add" onClick={() => setAddOpen(true)} style={{ width: 68, height: 68, marginTop: -36, borderRadius: 34, border: "none", color: "#fff", cursor: "pointer", background: "linear-gradient(180deg, #6d78c9 0%, #22264a 70%)", boxShadow: `0 10px 20px rgba(34,38,74,0.35), inset 0 1px 0 rgba(255,255,255,0.45), 0 0 18px ${c.glow}` }}>
            <ArrowMark />
          </button>
          <button type="button" aria-label="Settings" onClick={onSettings} style={navBtn(c)}><DotMark /></button>
        </nav>
      </div>

      {menu && (
        <Sheet title="Menu" isDark={isDark} onClose={() => setMenu(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Button isDark={isDark} onClick={() => { setMenu(false); onSettings?.(); }}>Settings</Button>
            <Button isDark={isDark} variant="ghost" onClick={() => onTheme(isDark ? "light" : "dark")}>{isDark ? "Switch to light" : "Switch to dark"}</Button>
          </div>
        </Sheet>
      )}
      {addOpen && (
        <Sheet title="Quick add" isDark={isDark} onClose={() => setAddOpen(false)}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {[
              ["grocery", "Grocery"],
              ["todo", "To-do"],
              ["doctor", "Doctor"],
            ].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={addKind === id} onClick={() => setAddKind(id)} style={{ flex: 1, minHeight: tokens.tap, borderRadius: 16, border: `1px solid ${addKind === id ? c.ink : c.glassBorder}`, background: addKind === id ? c.ink : "transparent", color: addKind === id ? "#fff" : c.ink, fontWeight: 700, cursor: "pointer" }}>
                {label}
              </button>
            ))}
          </div>
          <Input isDark={isDark} label={addKind === "doctor" ? "Who" : "What"} value={draft} onChange={(event) => setDraft(event.target.value)} />
          {addKind !== "grocery" && (
            <div style={{ marginTop: 10 }}>
              <Input isDark={isDark} label="Date" type="date" value={draftDate} onChange={(event) => setDraftDate(event.target.value)} />
            </div>
          )}
          <div style={{ marginTop: 14 }}>
            <Button isDark={isDark} disabled={!addReady} onClick={submitAdd}>Add</Button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

function tileFace(c) {
  return {
    width: "100%",
    aspectRatio: "1",
    borderRadius: tokens.radius.xl,
    border: `1px solid ${c.glassBorder}`,
    background: c.glass,
    boxShadow: `${c.shadow}, ${c.inset}`,
    backdropFilter: "blur(12px)",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    padding: 0,
  };
}

function LayoutButton({ label, pressed, onClick, c, children }) {
  return (
    <button type="button" aria-label={label} aria-pressed={pressed} onClick={onClick} style={{ minWidth: tokens.tap, minHeight: tokens.tap, borderRadius: 14, border: `1px solid ${c.glassBorder}`, background: pressed ? c.ink : c.glass, color: pressed ? "#fff" : c.ink, cursor: "pointer" }}>
      {children}
    </button>
  );
}

const iconBtn = {
  minWidth: tokens.tap,
  minHeight: tokens.tap,
  border: "none",
  background: "transparent",
  color: "#fff",
  borderRadius: 16,
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
};

function navBtn(c) {
  return { minWidth: tokens.tap, minHeight: tokens.tap, border: "none", background: "transparent", color: c.ink, cursor: "pointer", display: "grid", placeItems: "center" };
}

function CloudMark() {
  return (
    <svg width="28" height="20" viewBox="0 0 28 20" aria-hidden="true">
      <path d="M8 16h13a5 5 0 0 0 .4-10 7 7 0 0 0-13.5-1A4.5 4.5 0 0 0 8 16z" fill="#fff" />
    </svg>
  );
}
function MenuMark() {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
      <path d="M1 1h18M1 7h18M1 13h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function SearchMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M16 16l5 5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function SunMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="#fff" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function GridMark() {
  return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z" fill="currentColor" /></svg>;
}
function ListMark() {
  return <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z" fill="currentColor" /></svg>;
}
function HomeMark() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 L12 4 L20 11 V20 H4 Z" fill="currentColor" /></svg>;
}
function DotMark() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" /><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;
}
function ArrowMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16 6a6 6 0 1 0 1.5 4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M16 3v4h-4" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
