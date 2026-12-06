import { formatLocalDate } from "../../dates.js";

export function daysUntil(date, today = new Date()) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const [y, m, d] = date.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  return Math.round((target - start) / 86400000);
}

export function countdownLabel(date, today = new Date()) {
  const days = daysUntil(date, today);
  if (days == null) return "Date not set";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `${days} days to go`;
  if (days === -1) return "Yesterday";
  return `${Math.abs(days)} days ago`;
}

export function tripGroups(items) {
  const groups = new Map();
  for (const item of items || []) {
    const key = (item.name || "Trip").trim() || "Trip";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return [...groups.entries()].map(([name, bookings]) => ({
    name,
    bookings: bookings.slice().sort((a, b) => String(a.date).localeCompare(String(b.date))),
    start: bookings.map((b) => b.date).filter(Boolean).sort()[0] || "",
  }));
}

export function localToday(today = new Date()) {
  return formatLocalDate(today);
}

export function partitionBookings(items, today = new Date()) {
  const key = localToday(today);
  const upcoming = [];
  const past = [];
  for (const item of items || []) {
    if (item?.date && String(item.date) >= key) upcoming.push(item);
    else past.push(item);
  }
  return { upcoming, past };
}
