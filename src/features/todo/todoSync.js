// A deleted task must stay deleted when Drive or Firebase sends the old copy back.
export function mergeTodos(local, remote, tombstones) {
  const dead = new Set(tombstones || []);
  const map = new Map();
  function put(item, prefer) {
    if (!item || !item.id || dead.has(item.id) || item.deleted) return;
    const prev = map.get(item.id);
    if (!prev) {
      map.set(item.id, { ...item });
      return;
    }
    const next = prefer ? { ...prev, ...item } : { ...item, ...prev };
    next.fbId = item.fbId || prev.fbId;
    next.id = item.id;
    map.set(item.id, next);
  }
  for (const item of remote || []) put(item, false);
  for (const item of local || []) put(item, true);
  return [...map.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export function openTaskCount(sections) {
  return ["overdue", "today", "tomorrow", "week", "later", "none"].reduce(
    (sum, key) => sum + ((sections && sections[key] && sections[key].length) || 0),
    0,
  );
}
