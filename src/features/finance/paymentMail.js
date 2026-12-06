import { calendarDateFromText } from "../../dates.js";

export const PAYMENT_QUERIES = [
  'subject:"payment due" OR subject:"amount due" OR subject:"your bill" newer_than:120d',
  'subject:statement (subject:card OR subject:credit OR subject:utility OR subject:bill) newer_than:120d',
  'subject:rent OR subject:mortgage OR subject:insurance (subject:due OR subject:payment OR subject:premium) newer_than:120d',
  'subject:renewal OR subject:subscription (subject:renew OR subject:payment OR subject:due) newer_than:120d',
];

const BRANDS = [
  "chase", "citi", "capital one", "american express", "amex", "discover", "hdfc",
  "verizon", "at&t", "t-mobile", "xfinity", "comcast", "spectrum", "dte energy", "dte",
  "geico", "state farm", "progressive", "allstate", "netflix", "spotify", "hulu",
];

function titleCase(value) {
  return value.split(" ").map((part) => part ? part[0].toUpperCase() + part.slice(1) : part).join(" ");
}

export function payeeFrom(subject, body) {
  const text = `${subject || ""} ${body || ""}`;
  const ranked = BRANDS.slice().sort((a, b) => b.length - a.length);
  for (const brand of ranked) {
    if (text.toLowerCase().includes(brand)) return titleCase(brand);
  }
  const from = String(subject || "").match(/(?:bill from|statement from|payment to)\s+([A-Za-z][\w&.' -]{1,40})/i);
  if (from) return from[1].trim();
  const your = String(subject || "").match(/your\s+([A-Za-z][\w&.' -]{1,40}?)\s+(?:bill|statement|payment)/i);
  if (your) return your[1].trim();
  const cleaned = String(subject || "").replace(/^(fwd:|re:|fw:)\s*/i, "").replace(/\s+/g, " ").trim();
  return cleaned.slice(0, 80) || "Bill";
}

function labeledDate(text) {
  const match = String(text || "").match(/(?:payment\s+due(?:\s+date)?|due\s+date|due\s+by|due\s+on|pay\s+by|please\s+pay\s+by|amount\s+due\s+on|will\s+be\s+(?:withdrawn|drafted|debited)\s+on|automatic\s+payment\s+on)\s*[:\-]?\s*([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+[A-Za-z]{3,9}\.?\s+\d{4}|\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{4}-\d{2}-\d{2})/i);
  if (!match) return "";
  return calendarDateFromText(match[1]);
}

function moneyAfter(text, label) {
  const match = String(text || "").match(new RegExp(`(?:${label})\\s*[:\\-]?\\s*(?:\\$|USD\\s*|₹|Rs\\.?\\s*|INR\\s*)?\\s*([0-9][0-9,]*(?:\\.[0-9]{2})?)`, "i"));
  if (!match) return 0;
  const amount = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

function currencyOf(text) {
  return /₹|Rs\.?|INR/.test(String(text || "")) ? "INR" : "USD";
}

function categoryOf(text) {
  const value = String(text || "").toLowerCase();
  if (/credit card|minimum payment|card ending|statement/.test(value)) return "Credit Card";
  if (/mortgage|student loan|loan payment/.test(value)) return "Loan";
  if (/\brent\b/.test(value)) return "Rent";
  if (/insurance|premium|geico|state farm|progressive|allstate/.test(value)) return "Insurance";
  if (/subscription|renew|netflix|spotify|hulu/.test(value)) return "Subscription";
  return "Bill";
}

export function isMarketingMail(subject, body) {
  const head = String(subject || "");
  if (/%\s*off|\$\s*\d+\s*off|limited[- ]time|pre-approved|special offer|newsletter|earn \d+%|you're approved/i.test(head)) return true;
  const text = `${head} ${body || ""}`;
  const promo = /%\s*off|limited[- ]time offer|pre-approved|special offer|increase your (?:credit )?limit/i.test(text);
  const real = /payment due|amount due|minimum payment|due date/i.test(text);
  return promo && !real;
}

function isPaidNotice(text) {
  return /thank you for your payment|payment (?:has been |was )?received|we(?:'ve| have) received your payment|payment posted|payment was successful|successfully paid/i.test(text);
}

function isBill(text) {
  return /payment due|amount due|your bill|bill is ready|statement|minimum payment|premium|mortgage|rent due|autopay|automatic payment|subscription|renews|renewal/i.test(text);
}

function last4(text) {
  const match = String(text || "").match(/(?:ending(?:\s+in)?|last\s*4|x{2,})\s*(\d{4})/i);
  return match ? match[1] : "";
}

export function classifyPaymentMail(subject, body) {
  const text = `${subject || ""}\n${body || ""}`;
  if (isMarketingMail(subject, body)) return null;
  const payee = payeeFrom(subject, body);
  const amount = moneyAfter(text, "total\\s+amount\\s+due|new\\s+balance|amount\\s+due|payment\\s+of|automatic\\s+payment\\s+of");
  const minDue = moneyAfter(text, "minimum\\s+payment(?:\\s+due)?");
  if (isPaidNotice(text)) {
    return { kind: "paid", payee, amount: amount || minDue, dueDate: labeledDate(text), currency: currencyOf(text) };
  }
  if (!isBill(text)) return null;
  const dueDate = labeledDate(text);
  if (!dueDate) return null;
  const total = amount || minDue;
  if (!total) return null;
  return {
    kind: "due",
    payee,
    amount: amount || minDue,
    minDue,
    totalDue: amount || minDue,
    dueDate,
    currency: currencyOf(text),
    category: categoryOf(text),
    autopay: /autopay|automatic payment|will be (?:withdrawn|drafted|debited)/i.test(text),
    cardLast4: last4(text),
  };
}

export function safeBillId(messageId, payee, dueDate) {
  const msg = String(messageId || "").replace(/[^a-zA-Z0-9_-]/g, "");
  const slug = String(payee || "bill").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "bill";
  const day = String(dueDate || "").replace(/[^0-9]/g, "");
  const id = msg ? `bill_${msg}` : `bill_${slug}_${day}`;
  return /[.#$[\]/@]/.test(id) ? "" : id;
}

export function dedupeKey(item) {
  const name = String(item?.name || item?.payee || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  return `${name}|${item?.dueDate || ""}`;
}

function tombstoneSet(tombstones) {
  const dead = new Set();
  for (const entry of tombstones || []) {
    if (typeof entry === "string") dead.add(entry);
    else if (entry) {
      if (entry.id) dead.add(entry.id);
      if (entry.gmailId) dead.add(entry.gmailId);
      if (entry.dedupe) dead.add(entry.dedupe);
    }
  }
  return dead;
}

function blocked(item, dead) {
  if (!item) return true;
  return dead.has(item.id) || dead.has(item.gmailId) || dead.has(dedupeKey(item));
}

export function mergeReminders(local, remote, tombstones) {
  const dead = tombstoneSet(tombstones);
  const map = new Map();
  for (const item of remote || []) {
    if (!item?.id || /[.#$[\]/]/.test(item.id) || blocked(item, dead)) continue;
    map.set(item.id, { ...item });
  }
  for (const item of local || []) {
    if (!item?.id || /[.#$[\]/]/.test(item.id) || blocked(item, dead)) continue;
    map.set(item.id, { ...item });
  }
  return [...map.values()];
}

function samePayee(left, right) {
  const a = String(left || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const b = String(right || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  if (!a || !b) return false;
  return a === b || a.includes(b) || b.includes(a);
}

export function reminderFromMail(mail, messageId) {
  const id = safeBillId(messageId, mail.payee, mail.dueDate);
  if (!id) return null;
  return {
    id,
    gmailId: id,
    name: mail.payee,
    amount: mail.amount,
    currency: mail.currency || "USD",
    dueDate: mail.dueDate,
    recurrence: "One-time",
    category: mail.category || "Bill",
    notes: "",
    paid: false,
    autopay: Boolean(mail.autopay),
    source: "gmail",
    cardLast4: mail.cardLast4 || "",
    minDue: mail.minDue || 0,
    totalDue: mail.totalDue || mail.amount || 0,
    createdAt: Date.now(),
  };
}

export function applyMail(existing, parsed, tombstones) {
  const dead = tombstoneSet(tombstones);
  let items = mergeReminders(existing, [], tombstones);
  for (const mail of parsed || []) {
    if (!mail || mail.kind === "paid") continue;
    const next = reminderFromMail(mail, mail.messageId);
    if (!next || blocked(next, dead)) continue;
    const match = items.some((item) => item.gmailId === next.gmailId || dedupeKey(item) === dedupeKey(next));
    if (match) continue;
    items.push(next);
  }
  for (const mail of parsed || []) {
    if (!mail || mail.kind !== "paid") continue;
    const hit = items.find((item) => {
      if (item.paid || !samePayee(item.name, mail.payee)) return false;
      if (mail.dueDate && String(item.dueDate || "").slice(0, 7) === mail.dueDate.slice(0, 7)) return true;
      if (mail.amount && Math.abs(Number(item.amount) - Number(mail.amount)) < 0.01) return true;
      return false;
    });
    if (!hit) continue;
    items = items.map((item) => item.id === hit.id ? { ...item, paid: true } : item);
  }
  return items;
}

function monthTitle(key) {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function groupReminders(items, today) {
  const month = String(today || "").slice(0, 7);
  const overdue = [];
  const byMonth = new Map();
  const past = [];
  for (const item of items || []) {
    const due = String(item?.dueDate || "");
    const itemMonth = /^\d{4}-\d{2}/.test(due) ? due.slice(0, 7) : "";
    if (item?.paid && itemMonth && itemMonth < month) {
      past.push(item);
      continue;
    }
    if (!item?.paid && due && due < today) {
      overdue.push(item);
      continue;
    }
    const key = itemMonth && itemMonth >= month ? itemMonth : month;
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key).push(item);
  }
  const byDate = (a, b) => String(a.dueDate || "").localeCompare(String(b.dueDate || ""));
  overdue.sort(byDate);
  past.sort((a, b) => String(b.dueDate || "").localeCompare(String(a.dueDate || "")));
  const months = [...byMonth.keys()].sort().map((key) => ({
    key,
    label: key === month ? "This month" : monthTitle(key),
    items: byMonth.get(key).sort(byDate),
  }));
  return { overdue, months, past };
}

export function dueReminderCount(grouped) {
  const rows = [...(grouped?.overdue || []), ...(grouped?.months || []).flatMap((month) => month.items || [])];
  return rows.filter((item) => item && !item.paid).length;
}
