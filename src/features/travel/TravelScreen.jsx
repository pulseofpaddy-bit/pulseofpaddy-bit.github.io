import { useState } from "react";
import { homePalette, tokens } from "../../theme/tokens.js";
import { ScreenHero, HEROES } from "../../components/shell/ScreenShell.jsx";
import { Sheet } from "../../components/ui/Sheet.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Input } from "../../components/ui/Input.jsx";
import { EmptyState } from "../../components/ui/EmptyState.jsx";
import { countdownLabel, partitionBookings, tripGroups } from "./countdown.js";

export function TravelScreen({ isDark, trips, types, filter, onFilter, onSync, syncing, canSync, syncMsg, needsReconnect, onReconnect, onSave, onDelete, onBack }) {
  const c = homePalette(isDark);
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ type: types[0]?.id || "", name: "", date: "", time: "", notes: "" });
  const shown = filter === "all" ? trips : trips.filter((trip) => trip.type === filter);
  const { upcoming, past } = partitionBookings(shown);
  const groups = tripGroups(upcoming);
  const pastGroups = tripGroups(past);

  return (
    <>
      <ScreenHero
        title="Travel"
        subtitle="Trips and bookings"
        image={HEROES.reservations}
        isDark={isDark}
        onBack={onBack}
        action={canSync ? (
          <button type="button" onClick={onSync} disabled={syncing} style={ghost}>{syncing ? "Syncing…" : "Sync email"}</button>
        ) : null}
      />
      <div style={{ padding: "4px 16px 28px" }}>
        {(syncMsg || needsReconnect) && (
          <div role="status" style={{ margin: "0 0 12px" }}>
            <div style={{ fontSize: 13, color: needsReconnect ? "#be123c" : c.muted }}>{needsReconnect ? "Gmail session expired. Sign in again to reconnect Gmail." : syncMsg}</div>
            {needsReconnect && onReconnect ? (
              <button type="button" onClick={onReconnect} style={{ marginTop: 4, minHeight: 36, border: "none", background: "transparent", color: c.ink, fontWeight: 800, cursor: "pointer", padding: 0 }}>Sign in again</button>
            ) : null}
          </div>
        )}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", marginBottom: 12 }}>
          <button type="button" aria-pressed={filter === "all"} onClick={() => onFilter("all")} style={chip(c, filter === "all")}>All</button>
          {types.map((type) => (
            <button key={type.id} type="button" aria-pressed={filter === type.id} onClick={() => onFilter(type.id)} style={chip(c, filter === type.id)}>{type.label}</button>
          ))}
        </div>
        {groups.length === 0 && <EmptyState isDark={isDark} title="No upcoming trips" body="Add a booking, or sync email after you connect Gmail. Past bookings stay below." />}
        {groups.map((group) => (
          <button key={group.name} type="button" onClick={() => setOpen(group)} style={{ display: "block", width: "100%", textAlign: "left", padding: 0, marginBottom: 12, border: `1px solid ${c.glassBorder}`, borderRadius: tokens.radius.xl, overflow: "hidden", background: c.glass, color: c.ink, cursor: "pointer", boxShadow: c.shadow }}>
            <div style={{ position: "relative", height: 120 }}>
              <img src={HEROES.reservations} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(16,18,40,0.05), rgba(16,18,40,0.72))" }} />
              <div style={{ position: "absolute", left: 14, right: 14, bottom: 12, color: "#fff" }}>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{group.name}</div>
                <div style={{ fontSize: 13 }}>{countdownLabel(group.start)} · {group.bookings.length} booking{group.bookings.length === 1 ? "" : "s"}</div>
              </div>
            </div>
          </button>
        ))}
        {pastGroups.length > 0 && (
          <details style={{ marginBottom: 12 }}>
            <summary style={{ minHeight: tokens.tap, display: "flex", alignItems: "center", color: c.muted, fontWeight: 700, cursor: "pointer" }}>Past bookings ({past.length})</summary>
            {pastGroups.map((group) => (
              <button key={`past-${group.name}`} type="button" onClick={() => setOpen(group)} style={{ display: "block", width: "100%", textAlign: "left", marginTop: 8, padding: 12, border: `1px solid ${c.glassBorder}`, borderRadius: 16, background: c.glass, color: c.ink, cursor: "pointer" }}>
                <div style={{ fontWeight: 800 }}>{group.name}</div>
                <div style={{ fontSize: 13, color: c.muted }}>{countdownLabel(group.start)} · {group.bookings.length} booking{group.bookings.length === 1 ? "" : "s"}</div>
              </button>
            ))}
          </details>
        )}
        <button type="button" onClick={() => setAdding(true)} style={{ ...chip(c, true), width: "100%" }}>Add a booking</button>
      </div>
      {open && (
        <Sheet title={open.name} isDark={isDark} onClose={() => setOpen(null)}>
          <div style={{ borderLeft: `2px solid ${c.glassBorder}`, marginLeft: 8, paddingLeft: 14 }}>
            {open.bookings.map((booking) => (
              <article key={booking.id} style={{ marginBottom: 14 }}>
                <div style={{ fontWeight: 800 }}>{booking.type || "Booking"}</div>
                <div style={{ color: c.muted, fontSize: 13 }}>{booking.date}{booking.time ? ` · ${booking.time}` : ""}</div>
                {booking.confirmNo && <div style={{ fontSize: 13 }}>Confirmation · {booking.confirmNo}</div>}
                {booking.address && <div style={{ fontSize: 13 }}>{booking.address}</div>}
                {booking.notes && <div style={{ fontSize: 13 }}>{booking.notes}</div>}
                <button type="button" onClick={() => onDelete(booking.id)} style={{ minHeight: tokens.tap, border: "none", background: "transparent", color: c.muted, fontWeight: 700, cursor: "pointer", padding: 0 }}>Delete</button>
              </article>
            ))}
          </div>
        </Sheet>
      )}
      {adding && (
        <Sheet title="New booking" isDark={isDark} onClose={() => setAdding(false)}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            {types.map((type) => (
              <button key={type.id} type="button" aria-pressed={draft.type === type.id} onClick={() => setDraft((d) => ({ ...d, type: type.id }))} style={chip(c, draft.type === type.id)}>{type.label}</button>
            ))}
          </div>
          <Input isDark={isDark} label="Trip name" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <Input isDark={isDark} label="Date" type="date" value={draft.date} onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))} />
            <Input isDark={isDark} label="Time" type="time" value={draft.time} onChange={(e) => setDraft((d) => ({ ...d, time: e.target.value }))} />
          </div>
          <div style={{ height: 10 }} />
          <Input isDark={isDark} label="Notes" value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} />
          <div style={{ marginTop: 14 }}>
            <Button isDark={isDark} disabled={!draft.name || !draft.date} onClick={() => { onSave(draft); setAdding(false); }}>Save booking</Button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function chip(c, on) {
  return { minHeight: tokens.tap, padding: "0 14px", borderRadius: 999, border: `1px solid ${on ? c.ink : c.glassBorder}`, background: on ? c.ink : c.glass, color: on ? "#fff" : c.ink, fontWeight: 700, cursor: "pointer", flexShrink: 0 };
}
const ghost = { minHeight: tokens.tap, borderRadius: 16, border: "1px solid rgba(255,255,255,0.35)", background: "rgba(16,18,40,0.35)", color: "#fff", fontWeight: 700, cursor: "pointer", padding: "0 12px" };
