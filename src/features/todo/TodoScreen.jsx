import { useEffect, useRef, useState } from "react";
import { homePalette, tokens } from "../../theme/tokens.js";
import { ScreenHero, HEROES } from "../../components/shell/ScreenShell.jsx";
import { Sheet } from "../../components/ui/Sheet.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { dueLabel, naturalDue, todoSections } from "./naturalDue.js";
import { openTaskCount } from "./todoSync.js";
import { formatLocalDate } from "../../dates.js";

const PRIORITY = {
  high: { label: "High", color: "#be123c" },
  medium: { label: "Medium", color: "#b45309" },
  low: { label: "Low", color: "#047857" },
};
const PRIORITY_ORDER = ["medium", "high", "low"];

export function TodoScreen({ isDark, items, members, assignee, onAssignee, onAdd, onToggle, onDelete, onUpdate, onRestore, onBack }) {
  const c = homePalette(isDark);
  const today = new Date();
  const [text, setText] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState("medium");
  const [who, setWho] = useState(members[0] || "");
  const [picker, setPicker] = useState(null);
  const [burst, setBurst] = useState("");
  const [doneOpen, setDoneOpen] = useState(false);
  const [undo, setUndo] = useState(null);
  const undoTimer = useRef(null);
  const filtered = assignee === "all" ? items : items.filter((item) => memberMatch(item.assignee, assignee));
  const sections = todoSections(filtered, today);
  const open = openTaskCount(sections);
  const ratio = filtered.length ? sections.done.length / filtered.length : 1;

  useEffect(() => () => { if (undoTimer.current) clearTimeout(undoTimer.current); }, []);

  function add() {
    if (!text.trim()) return;
    onAdd(text.trim(), due, priority, who);
    setText("");
    setDue("");
  }

  function chooseDate(value) {
    if (picker?.id) onUpdate?.(picker.id, { dueDate: value });
    else setDue(value);
    setPicker(null);
  }

  function remove(item) {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    onDelete(item.id);
    setUndo(item);
    undoTimer.current = setTimeout(() => setUndo(null), 4000);
  }

  function undoDelete() {
    if (!undo) return;
    if (undoTimer.current) clearTimeout(undoTimer.current);
    onRestore?.(undo);
    setUndo(null);
  }

  const groups = [
    ["Overdue", sections.overdue, true],
    ["Today", sections.today, false],
    ["Tomorrow", sections.tomorrow, false],
    ["This week", sections.week, false],
    ["Later", sections.later, false],
    ["No date", sections.none, false],
  ];

  return (
    <>
      <ScreenHero title="To-Do" subtitle="Tasks for the household" image={HEROES.todo} isDark={isDark} onBack={onBack} />
      <div style={{ padding: "4px 16px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
          <Progress ratio={ratio} c={c} />
          <div>
            <div style={{ fontWeight: 800 }}>{sections.done.length} done</div>
            <div style={{ color: c.muted, fontSize: 13 }}>{open === 0 ? "All caught up" : `${open} still open`}</div>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); add(); }} style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <input aria-label="Task" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a task" style={{ ...field(c), flex: 1 }} />
            {text.trim() && <button type="submit" aria-label="Add task" style={send(c)}>Add</button>}
          </div>
          <div style={{ display: "flex", gap: 8, overflowX: "auto" }}>
            <button type="button" onClick={() => setPicker({ id: null })} style={chip(c, Boolean(due))}>{due ? dueLabel(due, today) : "Date"}</button>
            <button type="button" aria-label="Priority" onClick={() => setPriority(PRIORITY_ORDER[(PRIORITY_ORDER.indexOf(priority) + 1) % PRIORITY_ORDER.length])} style={chip(c, true, PRIORITY[priority].color)}>{PRIORITY[priority].label}</button>
            {members.map((name) => (
              <button key={name} type="button" aria-pressed={who === name} onClick={() => setWho(name)} style={chip(c, who === name)}>{initials(name)}</button>
            ))}
          </div>
        </form>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 12 }} role="group" aria-label="Show tasks for">
          {["all", ...members].map((name) => (
            <button key={name} type="button" aria-pressed={assignee === name} onClick={() => onAssignee(name)} style={chip(c, assignee === name)}>{name === "all" ? "All" : name}</button>
          ))}
        </div>
        {undo && (
          <div role="status" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, padding: "8px 12px", borderRadius: 16, background: c.chip, color: c.chipText }}>
            <span>Task deleted</span>
            <button type="button" onClick={undoDelete} style={{ minHeight: tokens.tap, border: "none", background: "transparent", color: c.chipText, fontWeight: 800, cursor: "pointer" }}>Undo</button>
          </div>
        )}
        {open === 0 && sections.done.length === 0 && <EmptyState isDark={isDark} title="Nothing on the list" body="Add a task. Pick a date from the calendar." />}
        {groups.map(([title, list, overdue]) => (
          <Group key={title} title={title} items={list} overdue={overdue} c={c} isDark={isDark} today={today} burst={burst} onToggle={(item) => { setBurst(item.id); onToggle(item.id, item.done); }} onDelete={remove} onDate={(item) => setPicker({ id: item.id, due: item.dueDate })} />
        ))}
        {sections.done.length > 0 && (
          <section>
            <button type="button" aria-expanded={doneOpen} onClick={() => setDoneOpen((v) => !v)} style={{ ...chip(c, false), width: "100%" }}>
              {doneOpen ? "Hide" : "Show"} completed ({sections.done.length})
            </button>
            {doneOpen && <Group title="Completed" items={sections.done} c={c} isDark={isDark} today={today} burst={burst} done onToggle={(item) => onToggle(item.id, item.done)} onDelete={remove} onDate={(item) => setPicker({ id: item.id, due: item.dueDate })} />}
          </section>
        )}
      </div>
      {picker && (
        <DateSheet isDark={isDark} value={picker.due || due} onClose={() => setPicker(null)} onPick={chooseDate} />
      )}
    </>
  );
}

function memberMatch(assignee, filter) {
  const a = String(assignee || "").toLowerCase();
  const f = String(filter || "").toLowerCase();
  return a === f || a.includes(f) || f.includes(a);
}

function Group({ title, items, c, isDark, today, onToggle, onDelete, onDate, done, overdue, burst }) {
  if (!items.length) return null;
  return (
    <section style={{ marginBottom: 16 }}>
      <h2 style={{ fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: overdue ? "#be123c" : c.muted }}>{title}</h2>
      {items.map((item) => (
        <TaskCard key={item.id} item={item} c={c} isDark={isDark} today={today} done={done} overdue={overdue} burst={burst === item.id} onToggle={() => onToggle(item)} onDelete={() => onDelete(item)} onDate={() => onDate(item)} />
      ))}
    </section>
  );
}

function TaskCard({ item, c, isDark, today, done, overdue, burst, onToggle, onDelete, onDate }) {
  const tone = PRIORITY[item.priority] || PRIORITY.medium;
  const [dx, setDx] = useState(0);
  const startX = useRef(0);
  const label = dueLabel(item.dueDate, today);
  return (
    <div style={{ position: "relative", margin: "8px 0" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: 18, background: "#be123c", color: "#fff", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 16, fontWeight: 800 }}>Delete</div>
      <article
        onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
        onTouchMove={(e) => { const next = e.touches[0].clientX - startX.current; setDx(next < 0 ? Math.max(next, -120) : 0); }}
        onTouchEnd={() => { if (dx < -72) onDelete(); setDx(0); }}
        style={{ position: "relative", display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", borderRadius: 18, background: isDark ? "#1c2140" : "#ffffff", border: `1px solid ${c.glassBorder}`, borderLeft: `4px solid ${overdue ? "#be123c" : tone.color}`, boxShadow: c.shadow, transform: `translateX(${dx}px)`, animation: burst ? "pulse-pop 280ms ease" : undefined }}
      >
        <button type="button" aria-label={done ? `Reopen ${item.text}` : `Complete ${item.text}`} onClick={onToggle} style={{ width: tokens.tap, height: tokens.tap, minWidth: tokens.tap, borderRadius: 99, border: `2px solid ${done ? tone.color : c.ink}`, background: done ? tone.color : "transparent", color: "#fff", fontWeight: 800, cursor: "pointer" }}>{done ? "✓" : ""}</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, textDecoration: done ? "line-through" : "none" }}>{item.text}</div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 4, flexWrap: "wrap" }}>
            {label && <button type="button" onClick={onDate} style={{ ...miniChip(c), color: overdue ? "#be123c" : c.ink }}>{label}</button>}
            {!label && <button type="button" onClick={onDate} style={miniChip(c)}>Add date</button>}
          </div>
        </div>
        {item.assignee && <span aria-label={item.assignee} title={item.assignee} style={{ width: 32, height: 32, borderRadius: 99, display: "grid", placeItems: "center", background: c.chip, color: c.chipText, fontSize: 11, fontWeight: 800, flexShrink: 0 }}>{initials(item.assignee)}</span>}
        <button type="button" aria-label={`Delete ${item.text}`} onClick={onDelete} style={{ minWidth: tokens.tap, minHeight: tokens.tap, border: "none", background: "transparent", color: c.muted, cursor: "pointer", fontSize: 18 }}>⌫</button>
      </article>
    </div>
  );
}

function DateSheet({ isDark, value, onClose, onPick }) {
  const today = new Date();
  const [cursor, setCursor] = useState(() => value ? new Date(`${value}T12:00:00`) : today);
  const [typed, setTyped] = useState("");
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  const c = homePalette(isDark);
  function pickDay(day) {
    const date = new Date(year, month, day);
    onPick(formatLocalDate(date));
  }
  function pickTyped() {
    const found = naturalDue(typed, today);
    if (found) onPick(found);
  }
  return (
    <Sheet title="Due date" isDark={isDark} onClose={onClose}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <button type="button" onClick={() => onPick(formatLocalDate(today))} style={chip(c, false)}>Today</button>
        <button type="button" onClick={() => onPick(naturalDue("tomorrow", today))} style={chip(c, false)}>Tomorrow</button>
        <button type="button" onClick={() => onPick(naturalDue("next week", today))} style={chip(c, false)}>Next week</button>
        <button type="button" onClick={() => onPick("")} style={chip(c, false)}>No date</button>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))} style={chip(c, false)}>‹</button>
        <strong>{cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</strong>
        <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))} style={chip(c, false)}>›</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, textAlign: "center" }}>
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <div key={`${d}${i}`} style={{ color: c.muted, fontSize: 12 }}>{d}</div>)}
        {cells.map((day, i) => day ? (
          <button key={day} type="button" onClick={() => pickDay(day)} style={{ minHeight: 40, borderRadius: 12, border: `1px solid ${c.glassBorder}`, background: value === formatLocalDate(new Date(year, month, day)) ? c.chip : "transparent", color: value === formatLocalDate(new Date(year, month, day)) ? c.chipText : c.ink, fontWeight: 700, cursor: "pointer" }}>{day}</button>
        ) : <span key={`e${i}`} />)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); pickTyped(); }} style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input aria-label="Type a date" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="or type Friday" style={{ ...field(c), flex: 1 }} />
        <button type="submit" style={chip(c, true)}>Use</button>
      </form>
    </Sheet>
  );
}

function Progress({ ratio, c }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-label={`${Math.round(ratio * 100)} percent done`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke={c.glassBorder} strokeWidth="6" />
      <circle cx="32" cy="32" r={r} fill="none" stroke={c.ink} strokeWidth="6" strokeDasharray={`${circ * ratio} ${circ}`} strokeLinecap="round" transform="rotate(-90 32 32)" />
      <text x="32" y="36" textAnchor="middle" fontSize="12" fill={c.ink} fontWeight="700">{Math.round(ratio * 100)}</text>
    </svg>
  );
}

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).slice(0, 2);
  const letters = parts.map((part) => part[0] || "").join("").toUpperCase();
  return letters || "?";
}

function chip(c, on, color) {
  return {
    minHeight: tokens.tap,
    padding: "0 14px",
    borderRadius: 999,
    border: `1px solid ${on ? (color || c.chip) : c.glassBorder}`,
    background: on ? (color || c.chip) : c.glass,
    color: on ? "#fff" : c.ink,
    fontWeight: 700,
    cursor: "pointer",
    flexShrink: 0,
  };
}
function miniChip(c) {
  return { minHeight: 32, padding: "0 10px", borderRadius: 999, border: `1px solid ${c.glassBorder}`, background: "transparent", color: c.ink, fontWeight: 700, cursor: "pointer" };
}
function field(c) {
  return { minHeight: tokens.tap, borderRadius: 16, border: `1px solid ${c.glassBorder}`, background: c.glass, color: c.ink, padding: "0 14px", font: "inherit" };
}
function send(c) {
  return { minHeight: tokens.tap, minWidth: tokens.tap, borderRadius: 16, border: "none", background: c.chip, color: c.chipText, fontWeight: 800, cursor: "pointer" };
}
