export function localISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function stripDays(events, today, span = 7) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Array.from({ length: span }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = localISODate(date);
    const items = (events || []).filter((event) => event?.date === key);
    return {
      key,
      day: date.getDate(),
      month: date.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
      items,
    };
  });
}

export function completionRatio(done, pending) {
  const finished = Number(done) || 0;
  const open = Number(pending) || 0;
  const total = finished + open;
  if (total <= 0) return 0.18;
  return Math.max(0.08, Math.min(1, finished / total));
}
