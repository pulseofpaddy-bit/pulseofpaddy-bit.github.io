export function addStore(stores, name, color = "#6B7280") {
  const label = String(name || "").trim();
  const list = Array.isArray(stores) ? stores : [];
  if (!label) return list;
  const taken = list.some((store) => {
    const id = String(store?.id || "").toLowerCase();
    const existing = String(store?.label || "").toLowerCase();
    return id === label.toLowerCase() || existing === label.toLowerCase();
  });
  if (taken) return list;
  return [...list, { id: label, label, emoji: "📌", color }];
}

export function removeStore(stores, id) {
  if (!id || id === "all") return Array.isArray(stores) ? stores : [];
  return (stores || []).filter((store) => store.id !== id);
}

export function storeItemCount(items, storeId) {
  return (items || []).filter((item) => item && item.store === storeId).length;
}

export function clearDoneItems(items) {
  return (items || []).filter((item) => item && !item.done);
}
