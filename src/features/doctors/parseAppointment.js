import { calendarDateFromText, formatLocalDate } from "../../dates.js";

export function htmlToText(html) {
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function walkParts(payload, found) {
  if (!payload) return;
  const data = payload.body?.data;
  if (payload.mimeType === "text/plain" && data) found.plain.push(decodeBody(data));
  if (payload.mimeType === "text/html" && data) found.html.push(htmlToText(decodeBody(data)));
  for (const part of payload.parts || []) walkParts(part, found);
}

export function decodeBody(raw) {
  try {
    const b64 = String(raw).replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const bytes = Uint8Array.from(atob(pad), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

// Clinic mail often has a short text/plain stub ("view in a browser") and the
// real visit details only in HTML. Prefer whichever part actually has a date.
export function messageText(payload) {
  const found = { plain: [], html: [] };
  walkParts(payload, found);
  const plain = found.plain.join("\n").trim();
  const html = found.html.join("\n").trim();
  const plainDate = extractFields("", plain).date;
  if (plainDate) return plain;
  if (html) return html;
  return plain;
}

export function classifyDoctor(subject, body) {
  const s = `${subject || ""} ${body || ""}`.toLowerCase();
  if (/pediatric|paediatr|well.?child|immunization|vaccination/.test(s)) return "Pediatrician";
  if (/gynecolog|ob.?gyn|prenatal|obstetric|mammogram/.test(s)) return "Gynecologist";
  if (/dental|dentist|orthodont|tooth|teeth|oral/.test(s)) return "Dentist";
  if (/eye exam|ophthal|optometr|vision/.test(s)) return "Eye doctor";
  if (/pharmacy|prescription|refill/.test(s)) return "Pharmacy";
  if (/hospital|urgent care|surgery|emergency/.test(s)) return "Hospital";
  if (/cardiolog|dermatolog|neurolog|orthoped|specialist/.test(s)) return "Specialist";
  if (/doctor|dr\.|physician|primary care|check-?up|appointment|clinic|mychart|practo|visit/.test(s)) return "Primary care";
  return "";
}

export function extractFields(subject, body) {
  const combined = `${subject || ""} ${body || ""}`.replace(/\s+/g, " ");
  let doctorName = "";
  const drMatch = combined.match(/(?:Dr\.?|Doctor)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
  if (drMatch) doctorName = drMatch[1].trim();
  const patterns = [
    /(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s+((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s*\d{4})/i,
    /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s*\d{4})/i,
    /(\d{4}-\d{2}-\d{2})/,
    /(\d{1,2}[/-]\d{1,2}[/-]\d{4})/,
  ];
  let date = "";
  for (const pattern of patterns) {
    const match = combined.match(pattern);
    if (!match) continue;
    const found = calendarDateFromText(match[1]);
    if (found) { date = found; break; }
  }
  let time = "";
  const timeMatch = combined.match(/(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm))/);
  if (timeMatch) {
    const [clock, ampm] = timeMatch[1].trim().toUpperCase().split(/\s+/);
    const [h, min] = clock.split(":").map(Number);
    const hour = ampm === "PM" && h < 12 ? h + 12 : ampm === "AM" && h === 12 ? 0 : h;
    time = `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  }
  let address = "";
  const addr = combined.match(/(\d{2,5}\s+[A-Za-z][^,]{3,40},\s*[A-Za-z .]+,\s*[A-Z]{2}\s*\d{5})/);
  if (addr) address = addr[1].trim();
  let phone = "";
  const phoneMatch = combined.match(/(\+?\d[\d\s().-]{8,}\d)/);
  if (phoneMatch) phone = phoneMatch[1].replace(/\s+/g, " ").trim();
  const reason = String(subject || "").replace(/^(Fwd:|Re:|Fw:)\s*/i, "").trim().slice(0, 120);
  return { doctorName, date, time, address, phone, reason };
}

export function localDay(value) {
  const date = value instanceof Date ? value : new Date(value);
  return formatLocalDate(date);
}

export function gmailFailureMessage(status) {
  if (status === 401) return "Google session expired. Sign out and sign in again.";
  if (status === 403) return "Gmail or Calendar access was not granted. Sign in again and allow both.";
  if (!status) return "";
  return `Google returned ${status}. Try Sync from email again.`;
}
