import { homePalette, tokens } from "../../theme/tokens.js";
import { ScreenHero, HEROES } from "../../components/shell/ScreenShell.jsx";
import { Sheet } from "../../components/ui/Sheet.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { countdownLabel, localToday, pastVisits, splitUpcoming, upcomingVisits } from "./visits.js";

function clock(time) {
  if (!time) return "";
  const [h, m] = String(time).split(":");
  const hr = parseInt(h, 10);
  if (Number.isNaN(hr)) return time;
  return `${hr % 12 || 12}:${m || "00"} ${hr < 12 ? "AM" : "PM"}`;
}

function when(visit) {
  if (!visit.date) return "Date not set";
  const day = new Date(`${visit.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  return clock(visit.time) ? `${day} · ${clock(visit.time)}` : day;
}

export function DoctorsScreen({
  isDark, visits, loading, members, filter, onFilter, types,
  form, setForm, editing, open, onOpen, onEdit, onClose, onSave,
  onDelete, onComplete, onSync, syncing, syncMsg, syncedAt, onBack,
}) {
  const c = homePalette(isDark);
  const today = localToday();
  const upcoming = upcomingVisits(visits, today, filter);
  const past = pastVisits(visits, today, filter);
  const { next, thisWeek, later } = splitUpcoming(upcoming, today);
  const who = filter === "All" ? "the household" : filter;

  return (
    <>
      <ScreenHero
        title="Doctors"
        subtitle="Visits and reminders"
        image={HEROES.doctor}
        isDark={isDark}
        onBack={onBack}
        action={(
          <button type="button" onClick={onSync} disabled={syncing} style={ghostBtn}>
            {syncing ? "Syncing…" : "Sync from email"}
          </button>
        )}
      />
      <div style={{ padding: "4px 16px 28px" }}>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8 }} role="group" aria-label="Family member">
          {["All", ...members].map((name) => (
            <button key={name} type="button" aria-pressed={filter === name} onClick={() => onFilter(name)} style={chip(c, filter === name)}>
              {name}
            </button>
          ))}
        </div>
        <div role="status" style={{ fontSize: 13, color: c.muted, margin: "4px 0 14px" }}>
          {syncMsg || (syncedAt ? "Mailbox checked." : "Not synced from email yet.")}
          {syncedAt ? ` Last synced ${new Date(syncedAt).toLocaleString()}.` : ""}
        </div>
        {loading && <EmptyState isDark={isDark} title="Loading visits" body="Checking the household copy." />}
        {!loading && !next && (
          <EmptyState isDark={isDark} title={`No upcoming visits for ${who}`} body="Add one, or sync appointment mail after you allow Gmail." />
        )}
        {next && <NextCard visit={next} today={today} c={c} onEdit={onEdit} onDelete={onDelete} onComplete={onComplete} />}
        <Timeline title="This week" visits={thisWeek} c={c} onEdit={onEdit} onDelete={onDelete} onComplete={onComplete} />
        <Timeline title="Later" visits={later} c={c} onEdit={onEdit} onDelete={onDelete} onComplete={onComplete} />
        {past.length > 0 && (
          <details style={{ marginTop: 8 }}>
            <summary style={{ minHeight: tokens.tap, display: "flex", alignItems: "center", color: c.muted, fontWeight: 700, cursor: "pointer" }}>Past visits ({past.length})</summary>
            <Timeline title="Past" visits={past} c={c} past onEdit={onEdit} onDelete={onDelete} onComplete={onComplete} />
          </details>
        )}
        <button type="button" onClick={onOpen} style={{ ...chip(c, true), width: "100%", marginTop: 8 }}>Add a visit</button>
      </div>
      {open && (
        <Sheet title={editing ? "Edit visit" : "New visit"} isDark={isDark} onClose={onClose}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {types.map((type) => (
              <button key={type} type="button" aria-pressed={form.doctor === type} onClick={() => setForm((f) => ({ ...f, doctor: type }))} style={chip(c, form.doctor === type)}>{type}</button>
            ))}
          </div>
          <Input isDark={isDark} label="Doctor" value={form.doctorName} onChange={(e) => setForm((f) => ({ ...f, doctorName: e.target.value }))} />
          <div style={{ height: 10 }} />
          <Input isDark={isDark} label="Clinic" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <Input isDark={isDark} label="Date" type="date" value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
            <Input isDark={isDark} label="Time" type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))} />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
            {members.map((name) => (
              <button key={name} type="button" aria-pressed={form.member === name} onClick={() => setForm((f) => ({ ...f, member: name }))} style={chip(c, form.member === name)}>{name}</button>
            ))}
          </div>
          <Input isDark={isDark} label="Reason" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
          <div style={{ height: 10 }} />
          <Input isDark={isDark} label="Follow-up" value={form.followUp || ""} onChange={(e) => setForm((f) => ({ ...f, followUp: e.target.value }))} />
          <div style={{ marginTop: 14 }}>
            <Button isDark={isDark} disabled={!form.doctor || !form.date} onClick={onSave}>{editing ? "Save changes" : "Save visit"}</Button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function NextCard({ visit, today, c, onEdit, onDelete, onComplete }) {
  return (
    <article style={{ marginBottom: 16, padding: 16, borderRadius: tokens.radius.xl, background: c.glass, border: `1px solid ${c.glassBorder}`, boxShadow: c.shadow }}>
      <div style={{ fontSize: 12, letterSpacing: "0.06em", textTransform: "uppercase", color: c.muted }}>Next visit</div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
        <h2 style={{ margin: "4px 0 0", fontSize: 22 }}>{visit.doctorName || visit.doctor || "Visit"}</h2>
        <div style={{ fontWeight: 800 }}>{countdownLabel(visit.date, today)}</div>
      </div>
      <p style={{ margin: "6px 0 0", color: c.muted }}>{visit.doctor}</p>
      <p style={{ margin: "8px 0 0", fontWeight: 700 }}>{when(visit)}</p>
      {visit.member && <p style={{ margin: "4px 0 0", color: c.muted, fontSize: 13 }}>{visit.member}</p>}
      {visit.address && <p style={{ margin: "4px 0 0", fontSize: 13 }}>Clinic · {visit.address}</p>}
      {visit.notes && <p style={{ margin: "4px 0 0", fontSize: 13 }}>Reason · {visit.notes}</p>}
      <VisitActions visit={visit} c={c} past={false} onEdit={onEdit} onDelete={onDelete} onComplete={onComplete} />
    </article>
  );
}

function Timeline({ title, visits, c, past, onEdit, onDelete, onComplete }) {
  if (!visits.length) return null;
  return (
    <section style={{ marginBottom: 18 }}>
      <h2 style={{ fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: c.muted }}>{title}</h2>
      <div style={{ borderLeft: `2px solid ${c.glassBorder}`, marginLeft: 10, paddingLeft: 16 }}>
        {visits.map((visit) => (
          <article key={visit.id} style={{ position: "relative", marginBottom: 12, padding: 14, borderRadius: tokens.radius.lg, background: c.glass, border: `1px solid ${c.glassBorder}`, boxShadow: c.shadow, opacity: past ? 0.72 : 1 }}>
            <span aria-hidden="true" style={{ position: "absolute", left: -22, top: 18, width: 10, height: 10, borderRadius: 99, background: past ? c.muted : c.ink }} />
            <div style={{ fontWeight: 800, fontSize: 16 }}>{visit.doctorName || "Visit"}</div>
            <div style={{ color: c.muted, fontSize: 13 }}>{visit.doctor}</div>
            <p style={{ margin: "8px 0 0", fontWeight: 700 }}>{when(visit)}</p>
            {visit.member && <p style={{ margin: "4px 0 0", color: c.muted, fontSize: 13 }}>{visit.member}</p>}
            {visit.address && <p style={{ margin: "4px 0 0", fontSize: 13 }}>Clinic · {visit.address}</p>}
            {visit.notes && <p style={{ margin: "4px 0 0", fontSize: 13 }}>Reason · {visit.notes}</p>}
            {visit.followUp && <p style={{ margin: "4px 0 0", fontSize: 13 }}>Follow-up · {visit.followUp}</p>}
            <VisitActions visit={visit} c={c} past={past} onEdit={onEdit} onDelete={onDelete} onComplete={onComplete} />
          </article>
        ))}
      </div>
    </section>
  );
}

function VisitActions({ visit, c, past, onEdit, onDelete, onComplete }) {
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
      <button type="button" aria-label={`Edit ${visit.doctorName || "visit"}`} onClick={() => onEdit(visit)} style={linkBtn(c)}>Edit</button>
      {visit.address && <a href={`https://maps.google.com/?q=${encodeURIComponent(visit.address)}`} target="_blank" rel="noopener noreferrer" style={linkBtn(c)}>Directions</a>}
      {visit.phone && <a href={`tel:${String(visit.phone).replace(/[^\d+]/g, "")}`} style={linkBtn(c)}>Call</a>}
      <button type="button" onClick={() => onComplete(visit.id, visit.done)} style={linkBtn(c)}>{past ? "Mark upcoming" : "Mark done"}</button>
      <button type="button" aria-label={`Delete ${visit.doctorName || "visit"}`} onClick={() => onDelete(visit.id)} style={linkBtn(c)}>Delete</button>
    </div>
  );
}

function chip(c, on) {
  return {
    minHeight: tokens.tap,
    padding: "0 14px",
    borderRadius: tokens.radius.pill,
    border: `1px solid ${on ? c.ink : c.glassBorder}`,
    background: on ? c.ink : c.glass,
    color: on ? "#fff" : c.ink,
    fontWeight: 700,
    cursor: "pointer",
    flexShrink: 0,
  };
}
function linkBtn(c) {
  return { minHeight: tokens.tap, display: "inline-flex", alignItems: "center", padding: "0 12px", borderRadius: tokens.radius.pill, border: `1px solid ${c.glassBorder}`, background: c.glass, color: c.ink, fontWeight: 700, textDecoration: "none", cursor: "pointer" };
}
const ghostBtn = { minHeight: tokens.tap, borderRadius: 16, border: "1px solid rgba(255,255,255,0.35)", background: "rgba(16,18,40,0.35)", color: "#fff", fontWeight: 700, cursor: "pointer", padding: "0 12px" };
