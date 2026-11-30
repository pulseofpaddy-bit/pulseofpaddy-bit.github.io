import { formatLocalDate } from "../../dates.js";

export function localToday(now = new Date()) {
  return formatLocalDate(now);
}

export function isUpcomingDate(date, today) {
  return Boolean(date) && String(date) >= String(today);
}

export function isUpcomingVisit(visit, today) {
  if (!visit || visit.done) return false;
  return isUpcomingDate(visit.date, today);
}

export function memberMatches(visitMember, chip) {
  if (!chip || chip === "All") return true;
  const stored = String(visitMember || "").trim().toLowerCase();
  const wanted = String(chip).trim().toLowerCase();
  if (!stored || !wanted) return false;
  if (stored === wanted) return true;
  return stored.includes(wanted) || wanted.includes(stored);
}

export function filterByMember(visits, chip) {
  return (visits || []).filter((visit) => memberMatches(visit?.member, chip));
}

export function upcomingVisits(visits, today, member = "All") {
  return filterByMember(visits, member)
    .filter((visit) => isUpcomingVisit(visit, today))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.time || "").localeCompare(String(b.time || "")));
}

export function pastVisits(visits, today, member = "All") {
  return filterByMember(visits, member)
    .filter((visit) => visit && !isUpcomingVisit(visit, today))
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
}

export function daysUntil(date, today) {
  const [year, month, day] = String(date || "").split("-").map(Number);
  const [ty, tm, td] = String(today || "").split("-").map(Number);
  if (!year || !ty) return 0;
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(ty, tm - 1, td)) / 86400000);
}

export function countdownLabel(date, today) {
  const days = daysUntil(date, today);
  if (days <= 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

export function splitUpcoming(visits, today) {
  const sorted = upcomingVisits(visits, today, "All");
  const next = sorted[0] || null;
  const thisWeek = [];
  const later = [];
  for (const visit of sorted.slice(1)) {
    if (daysUntil(visit.date, today) < 7) thisWeek.push(visit);
    else later.push(visit);
  }
  return { next, thisWeek, later };
}

export function assignMember(patient, meName, members) {
  const names = (members || []).filter((name) => name && name !== "All" && name !== "Me");
  const text = String(patient || "").trim().toLowerCase();
  if (text) {
    for (const name of names) {
      if (memberMatches(name, text) || memberMatches(text, name)) return name;
    }
  }
  return meName || "Me";
}

function visitIdentity(visit) {
  if (!visit) return "";
  if (visit.gmailId) return `g:${visit.gmailId}`;
  if (visit.calendarId) return `c:${visit.calendarId}`;
  if (visit.id) return `i:${visit.id}`;
  return `t:${visit.date || ""}|${visit.time || ""}|${visit.member || ""}|${visit.doctorName || ""}`;
}

export function mergeVisits(local, remote) {
  const map = new Map();
  function put(item) {
    if (!item || typeof item !== "object") return;
    const key = visitIdentity(item);
    const prev = map.get(key);
    if (!prev) {
      map.set(key, item);
      return;
    }
    map.set(key, {
      ...prev,
      ...item,
      id: prev.id || item.id,
      fbId: item.fbId || prev.fbId,
    });
  }
  for (const item of local || []) put(item);
  for (const item of remote || []) put(item);
  return [...map.values()];
}
