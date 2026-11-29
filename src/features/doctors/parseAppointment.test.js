import { describe, expect, test } from "vitest";
import { classifyDoctor, extractFields, gmailFailureMessage, htmlToText, messageText } from "./parseAppointment.js";

const htmlVisit = `
  <p>Your visit is confirmed.</p>
  <p>Dr. Anita Shah</p>
  <p>Monday, June 10, 2026 at 2:30 PM</p>
  <p>123 Main St, Canton, MI 48187</p>
  <p>Call (734) 555-0199</p>
`;

describe("appointment email parser", () => {
  test("reads a clinic HTML message when the plain part is only a stub", () => {
    const payload = {
      mimeType: "multipart/alternative",
      parts: [
        { mimeType: "text/plain", body: { data: btoa("View this message in your browser") } },
        { mimeType: "text/html", body: { data: btoa(htmlVisit) } },
      ],
    };
    const text = messageText(payload);
    const fields = extractFields("Your visit is confirmed", text);
    expect(fields.date).toBe("2026-06-10");
    expect(fields.time).toBe("14:30");
    expect(fields.doctorName).toBe("Anita Shah");
    expect(fields.address).toContain("Canton");
    expect(fields.phone).toContain("734");
    expect(classifyDoctor("Your visit is confirmed", text)).toBe("Primary care");
  });

  test("strips tags before looking for a date", () => {
    expect(htmlToText("<p>June 2, 2026</p>")).toContain("June 2, 2026");
    expect(extractFields("Dental cleaning", "Dentist visit on June 2, 2026 at 9:00 AM").date).toBe("2026-06-02");
    expect(classifyDoctor("Dental cleaning", "")).toBe("Dentist");
  });

  test("explains a denied Gmail token", () => {
    expect(gmailFailureMessage(403)).toMatch(/Sign in again/);
    expect(gmailFailureMessage(401)).toMatch(/expired/);
  });
});
