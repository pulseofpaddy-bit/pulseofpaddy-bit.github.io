import { describe, expect, test } from "vitest";
import {
  assignMember,
  countdownLabel,
  isUpcomingDate,
  mergeVisits,
  splitUpcoming,
  upcomingVisits,
} from "./visits.js";

const today = "2026-11-30";
const visits = [
  { id: "old", date: "2026-11-29", time: "09:00", member: "Rani", doctorName: "Old" },
  { id: "today", date: "2026-11-30", time: "15:00", member: "Rani", doctorName: "Today" },
  { id: "soon", date: "2026-12-02", time: "09:00", member: "Alan Turing", doctorName: "Soon" },
  { id: "later", date: "2026-12-20", time: "11:00", member: "Alan", doctorName: "Later" },
  { id: "done", date: "2026-12-01", time: "08:00", member: "Rani", doctorName: "Done", done: true },
];

describe("upcoming visits", () => {
  test("keeps today and later, drops past and done, soonest first", () => {
    expect(upcomingVisits(visits, today).map((visit) => visit.id)).toEqual(["today", "soon", "later"]);
    expect(isUpcomingDate("2026-11-29", today)).toBe(false);
    expect(isUpcomingDate("2026-11-30", today)).toBe(true);
  });

  test("a spouse chip matches that member's name", () => {
    expect(upcomingVisits(visits, today, "Alan").map((visit) => visit.id)).toEqual(["soon", "later"]);
    expect(upcomingVisits(visits, today, "Rani").map((visit) => visit.id)).toEqual(["today"]);
  });

  test("highlights the next visit and groups the rest", () => {
    const split = splitUpcoming(upcomingVisits(visits, today, "Alan"), today);
    expect(split.next.id).toBe("soon");
    expect(countdownLabel(split.next.date, today)).toBe("In 2 days");
    expect(split.later.map((visit) => visit.id)).toEqual(["later"]);
    expect(countdownLabel(today, today)).toBe("Today");
  });
});

describe("shared visit merge", () => {
  test("keeps a spouse visit that exists only on the household copy", () => {
    const local = [{ id: "today", date: "2026-11-30", member: "Rani", doctorName: "Today" }];
    const remote = [{ id: "soon", fbId: "fb1", gmailId: "appt_gmail_1", date: "2026-12-02", member: "Alan", doctorName: "Soon" }];
    const merged = mergeVisits(local, remote);
    expect(merged.map((visit) => visit.member).sort()).toEqual(["Alan", "Rani"]);
  });

  test("does not duplicate the same email twice", () => {
    const row = { id: "a", gmailId: "appt_gmail_9", date: "2026-12-01", member: "Rani" };
    const merged = mergeVisits([row], [{ ...row, fbId: "fb9", doctorName: "Shah" }]);
    expect(merged).toHaveLength(1);
    expect(merged[0].fbId).toBe("fb9");
    expect(merged[0].doctorName).toBe("Shah");
  });

  test("tags a mailbox to the signed-in member unless the email names someone else", () => {
    expect(assignMember("", "Rani", ["Rani", "Alan"])).toBe("Rani");
    expect(assignMember("Alan Turing", "Rani", ["Rani", "Alan"])).toBe("Alan");
  });
});
