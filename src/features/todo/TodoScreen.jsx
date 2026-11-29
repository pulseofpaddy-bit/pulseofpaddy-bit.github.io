import { useState } from "react";
import { homePalette, tokens } from "../../theme/tokens.js";
import { ScreenHero, HEROES } from "../../components/shell/ScreenShell.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { naturalDue, todoSections } from "./naturalDue.js";

const PRIORITY = {
  high: { label: "High", color: "#be123c" },
  medium: { label: "Medium", color: "#b45309" },
  low: { label: "Low", color: "#047857" },
};

export function TodoScreen({ isDark, items, members, assignee, onAssignee, onAdd, onToggle, onDelete, onBack }) {
  const c = homePalette(isDark);
  const [text, setText] = useState("");
  const [when, setWhen] = useState("");
  const [priority, setPriority] = useState("medium");
  const [who, setWho] = useState(members[0] || "Family");
  const [burst, setBurst] = useState("");
  const filtered = assignee === "all" ? items : items.filter((item) => {
    const a = String(item.assignee || "").toLowerCase();
    const f = assignee.toLowerCase();
    return a === f || a.includes(f) || f.includes(a);
  });
  const sections = todoSections(filtered);
  const total = filtered.length || 1;
  const done = sections.done.length;
  const ratio = filtered.length ? done / total : 0;

  function add() {
    const due = naturalDue(when) || (/^\d{4}-\d{2}-\d{2}$/.test(when) ? when : "");
    if (!text.trim()) return;
    onAdd(text.trim(), due, priority, who);
    setText("");
    setWhen("");
  }

  function complete(item) {
    setBurst(item.id);
    onToggle(item.id, item.done);
  }

  return (
    <>
      <ScreenHero title="To-Do" subtitle="Tasks for the household" image={HEROES.todo} isDark={isDark} onBack={onBack} />
      <div style={{ padding: "4px 16px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
          <Progress ratio={ratio} c={c} />
          <div>
            <div style={{ fontWeight: 800 }}>{sections.done.length} done</div>
            <div style={{ color: c.muted, fontSize: 13 }}>{sections.today.length + sections.upcoming.length} still open</div>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); add(); }} style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
          <input aria-label="Task" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a task" style={field(c)} />
          <input aria-label="Due" value={when} onChange={(e) => setWhen(e.target.value)} placeholder="today, tomorrow, Friday, or a date" style={field(c)} />
          <div style={{ display: "flex", gap: 8, overflowX: "auto" }}>
            {Object.entries(PRIORITY).map(([id, meta]) => (
              <button key={id} type="button" aria-pressed={priority === id} onClick={() => setPriority(id)} style={chip(c, priority === id, meta.color)}>{meta.label}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, overflowX: "auto" }}>
            {members.map((name) => (
              <button key={name} type="button" aria-pressed={who === name} onClick={() => setWho(name)} style={chip(c, who === name)}>{name}</button>
            ))}
          </div>
          <button type="submit" style={{ ...chip(c, true), width: "100%" }}>Add task</button>
        </form>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 12 }} role="group" aria-label="Show tasks for">
          {["all", ...members].map((name) => (
            <button key={name} type="button" aria-pressed={assignee === name} onClick={() => onAssignee(name)} style={chip(c, assignee === name)}>{name === "all" ? "All" : name}</button>
          ))}
        </div>
        {filtered.length === 0 && <EmptyState isDark={isDark} title="Nothing on the list" body="Add a task above. Due dates like today or Friday work." />}
        <Group title="Due today" items={sections.today} c={c} burst={burst} onToggle={complete} onDelete={onDelete} />
        <Group title="Upcoming" items={sections.upcoming} c={c} burst={burst} onToggle={complete} onDelete={onDelete} />
        <Group title="Done" items={sections.done} c={c} burst={burst} onToggle={complete} onDelete={onDelete} done />
      </div>
    </>
  );
}

function Group({ title, items, c, onToggle, onDelete, done, burst }) {
  if (!items.length) return null;
  return (
    <section style={{ marginBottom: 16 }}>
      <h2 style={{ fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: c.muted }}>{title}</h2>
      {items.map((item) => {
        const tone = PRIORITY[item.priority] || PRIORITY.medium;
        return (
          <div key={item.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${c.glassBorder}`, animation: burst === item.id ? "pulse-pop 280ms ease" : undefined }}>
            <button type="button" aria-label={done ? `Reopen ${item.text}` : `Complete ${item.text}`} onClick={() => onToggle(item)} style={{ minWidth: tokens.tap, minHeight: tokens.tap, borderRadius: 16, border: "none", background: done ? tone.color : c.glass, color: done ? "#fff" : c.ink, fontWeight: 800, cursor: "pointer" }}>{done ? "✓" : ""}</button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, textDecoration: done ? "line-through" : "none" }}>{item.text}</div>
              <div style={{ fontSize: 12, color: tone.color }}>{tone.label}{item.dueDate ? ` · ${item.dueDate}` : ""}{item.assignee ? ` · ${item.assignee}` : ""}</div>
            </div>
            <button type="button" aria-label={`Delete ${item.text}`} onClick={() => onDelete(item.id)} style={{ minHeight: tokens.tap, border: "none", background: "transparent", color: c.muted, cursor: "pointer" }}>Delete</button>
          </div>
        );
      })}
    </section>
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

function chip(c, on, color) {
  return { minHeight: tokens.tap, padding: "0 14px", borderRadius: 999, border: `1px solid ${on ? (color || c.ink) : c.glassBorder}`, background: on ? (color || c.ink) : c.glass, color: on ? "#fff" : c.ink, fontWeight: 700, cursor: "pointer", flexShrink: 0 };
}
function field(c) {
  return { minHeight: tokens.tap, borderRadius: 16, border: `1px solid ${c.glassBorder}`, background: c.glass, color: c.ink, padding: "0 14px", font: "inherit" };
}
