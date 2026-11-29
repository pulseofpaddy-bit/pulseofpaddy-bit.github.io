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

export function todoSections(items, today = new Date()) {
  const key = formatLocalDate(today);
  const open = (items || []).filter((item) => !item.done);
  return {
    today: open.filter((item) => item.dueDate && item.dueDate <= key),
    upcoming: open.filter((item) => !item.dueDate || item.dueDate > key),
    done: (items || []).filter((item) => item.done),
  };
}
