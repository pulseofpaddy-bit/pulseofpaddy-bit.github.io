const MONTHS = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9,
  september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

const DATE_TOKEN = String.raw`(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s*)?(?:\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{1,2}\s+[A-Za-z]{3,9}\.?,?\s+\d{4}|[A-Za-z]{3,9}\.?\s+\d{1,2}(?:,?\s*\d{4})?)`;

const EXCLUDE = "-category:promotions -category:social newer_than:180d";

export const TRAVEL_QUERIES = [
  { hint: "flight", q: `(subject:itinerary OR subject:"flight receipt" OR subject:"trip confirmation" OR subject:"your trip" OR subject:confirmation OR subject:"e-ticket" OR subject:"boarding pass" OR subject:"booking confirmation" OR subject:"flight confirmation") ${EXCLUDE}` },
  { hint: "hotel", q: `(subject:"Your Reservation" OR subject:"reservation confirmed" OR subject:"booking confirmed" OR subject:hotel OR subject:inn OR subject:suites OR subject:resort OR subject:airbnb OR subject:vrbo OR subject:expedia OR subject:"booking.com") ${EXCLUDE}` },
  { hint: "car", q: `(subject:"car rental" OR subject:"rental confirmation" OR subject:"rental reservation" OR subject:hertz OR subject:avis OR subject:enterprise OR subject:budget OR subject:national OR subject:alamo OR subject:sixt OR subject:turo) ${EXCLUDE}` },
  { hint: "event", q: `(subject:"event confirmation" OR subject:"order confirmation" subject:ticket OR subject:"your tickets" OR subject:ticketmaster OR subject:eventbrite) ${EXCLUDE}` },
];

export const TRAVEL_QUERY_LIMIT = 25;

function bookingSignal(text) {
  return /confirmation|booking|itinerary|reservation|e-?ticket|check-?in|boarding|record locator|\bpnr\b/i.test(text);
}

function ymd(year, month, day) {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (y < 2020 || y > 2035 || m < 1 || m > 12 || d < 1 || d > 31) return "";
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return "";
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function parseBookingDate(raw, now = new Date()) {
  let text = String(raw || "").trim();
  text = text.replace(/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s*/i, "");
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return ymd(iso[1], iso[2], iso[3]);
  const us = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (us) return ymd(us[3], us[1], us[2]);
  const monthFirst = text.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:,?\s*(\d{4}))?$/);
  if (monthFirst && MONTHS[monthFirst[1].toLowerCase()]) {
    return ymd(monthFirst[3] || now.getFullYear(), MONTHS[monthFirst[1].toLowerCase()], monthFirst[2]);
  }
  const dayFirst = text.match(/^(\d{1,2})\s+([A-Za-z]{3,9})\.?,?\s*(\d{4})?$/);
  if (dayFirst && MONTHS[dayFirst[2].toLowerCase()]) {
    return ymd(dayFirst[3] || now.getFullYear(), MONTHS[dayFirst[2].toLowerCase()], dayFirst[1]);
  }
  return "";
}

function labeledDate(text, label, now) {
  const match = String(text || "").match(new RegExp(`${label}\\s*[:\\-]?\\s*(${DATE_TOKEN})`, "i"));
  return match ? parseBookingDate(match[1], now) : "";
}

function firstDateIn(text, now) {
  const source = String(text || "");
  const pattern = new RegExp(DATE_TOKEN, "gi");
  let match;
  while ((match = pattern.exec(source))) {
    const around = source.slice(Math.max(0, match.index - 24), match.index + match[0].length + 12);
    if (/copyright|©|all rights reserved/i.test(around)) continue;
    const parsed = parseBookingDate(match[0], now);
    if (parsed) return parsed;
  }
  return "";
}

export function extractBookingDate(subject, body, now = new Date()) {
  const text = `${subject || ""}\n${body || ""}`;
  const labels = [
    "check-?in",
    "depart(?:ure)?",
    "outbound",
    "flight date",
    "pick-?up",
    "pickup",
    "event date",
    "arrival",
    "drop-?off",
    "\\bdate\\b",
  ];
  for (const label of labels) {
    const found = labeledDate(text, label, now);
    if (found) return found;
  }
  return firstDateIn(subject, now) || firstDateIn(body, now);
}

// Marketing mail was matching "ticket" or "car rental" and landing in Travel.
// An Unsubscribe footer is normal on a real confirmation, so it is not enough by itself.
export function isMarketingMail(subject, body) {
  const head = String(subject || "").trim();
  const text = `${head} ${body || ""}`;
  const signal = bookingSignal(text);
  if (/\$\s*\d+\s*(?:off|ticket\s+to)\b/i.test(head)) return true;
  if (/\$\s*\d+\s*off\b/i.test(text)) return true;
  if (/\$\s*\d+\s*ticket\s+to\b/i.test(text) && !signal) return true;
  if (/%\s*off|promo code|limited[- ]time/i.test(head)) return true;
  if (/%\s*off|promo code|limited[- ]time/i.test(text) && !signal) return true;
  if (/\bnewsletter\b/i.test(head) || (/\bnewsletter\b/i.test(text) && !signal)) return true;
  if (/^notification:/i.test(head) && !/confirmation\s*(number|#|no\b)/i.test(text)) return true;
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
