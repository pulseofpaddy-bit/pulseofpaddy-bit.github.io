// Marketing mail was matching "ticket" or "car rental" and landing in Travel.
export function isMarketingMail(subject, body) {
  const text = `${subject || ""} ${body || ""}`;
  if (/\$\s*\d+/.test(text) && /\b(off|ticket|deal|offer|promo|discount)\b/i.test(text)) return true;
  if (/%\s*off|unsubscribe|newsletter|promo code|limited[- ]time/i.test(text)) return true;
  if (/^notification:/i.test(String(subject || "").trim()) && !/confirmation\s*(number|#|no\b)/i.test(text)) return true;
  return false;
}

export function isRealConfirmation(item) {
  if (!item || !/^\d{4}-\d{2}-\d{2}$/.test(item.date || "")) return false;
  if (isMarketingMail(item.name, item.notes)) return false;
  if (/^notification:/i.test(String(item.name || "").trim())) return false;
  if (String(item.confirmNo || "").trim().length >= 5) return true;
  if (item.checkOut || item.checkInTime) return true;
  const notes = `${item.notes || ""} ${item.name || ""}`;
  return /confirm|itinerary|e-ticket|boarding|check-?in|[A-Z]{3}\s*(?:→|->)\s*[A-Z]{3}/i.test(notes);
}

export function shouldRemoveSaved(item) {
  if (!item) return false;
  if (isMarketingMail(item.name, `${item.notes || ""} ${item.address || ""}`)) return true;
  const fromEmail = item.source === "gmail" || String(item.googleId || "").startsWith("gmail_");
  return fromEmail && !isRealConfirmation(item);
}

// The Firebase push id is the path key. A stored id like gmail_resv_a.b.com_1
// contains "." and the REST API answers 400 Invalid path.
export function reservationKey(pushId) {
  const key = String(pushId || "");
  if (!key || /[.#$[\]/]/.test(key)) return "";
  return key;
}
