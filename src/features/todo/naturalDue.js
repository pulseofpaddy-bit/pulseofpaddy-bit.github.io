import { formatLocalDate } from "../../dates.js";

export function naturalDue(text, today = new Date()) {
  const raw = String(text || "").trim().toLowerCase();
  if (!raw) return "";
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (raw === "today") return formatLocalDate(base);
  if (raw === "tomorrow") {
    base.setDate(base.getDate() + 1);
    return formatLocalDate(base);
  }
  if (raw === "next week") {
    base.setDate(base.getDate() + 7);
    return formatLocalDate(base);
  }
  const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const idx = weekdays.indexOf(raw);
  if (idx >= 0) {
    const delta = (idx - base.getDay() + 7) % 7 || 7;
    base.setDate(base.getDate() + delta);
    return formatLocalDate(base);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  return "";
}

function shift(today, days) {
  const next = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  next.setDate(next.getDate() + days);
  return formatLocalDate(next);
}

export function dueLabel(dueDate, today = new Date()) {
  if (!dueDate) return "";
  const key = formatLocalDate(today);
  const tomorrow = shift(today, 1);
  if (dueDate < key) {
    const [y, m, d] = dueDate.split("-").map(Number);
    const [ty, tm, td] = key.split("-").map(Number);
    const days = Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / 86400000);
    return `Overdue ${days}d`;
  }
  if (dueDate === key) return "Today";
  if (dueDate === tomorrow) return "Tomorrow";
  const date = new Date(`${dueDate}T12:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export function todoSections(items, today = new Date()) {
  const key = formatLocalDate(today);
  const tomorrow = shift(today, 1);
  const weekEnd = shift(today, 7);
  const open = (items || []).filter((item) => item && !item.done);
  return {
    overdue: open.filter((item) => item.dueDate && item.dueDate < key),
    today: open.filter((item) => item.dueDate === key),
    tomorrow: open.filter((item) => item.dueDate === tomorrow),
    week: open.filter((item) => item.dueDate > tomorrow && item.dueDate <= weekEnd),
    later: open.filter((item) => item.dueDate > weekEnd),
    none: open.filter((item) => !item.dueDate),
    done: (items || []).filter((item) => item && item.done),
  };
}
