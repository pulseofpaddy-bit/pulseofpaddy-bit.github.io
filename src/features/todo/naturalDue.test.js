import { describe, expect, test } from "vitest";
import { naturalDue, todoSections } from "./naturalDue.js";

describe("naturalDue", () => {
  const today = new Date(2026, 10, 29); // Sunday
  test("reads today, tomorrow, a weekday, and a written date", () => {
    expect(naturalDue("today", today)).toBe("2026-11-29");
    expect(naturalDue("tomorrow", today)).toBe("2026-11-30");
    expect(naturalDue("Friday", today)).toBe("2026-12-04");
    expect(naturalDue("2026-12-01", today)).toBe("2026-12-01");
    expect(naturalDue("sometime", today)).toBe("");
  });
});

describe("todoSections", () => {
  test("splits overdue, today, tomorrow, this week, later, and no date", () => {
    const sections = todoSections([
      { id: "1", dueDate: "2026-11-28", done: false },
      { id: "2", dueDate: "2026-11-29", done: false },
      { id: "6", dueDate: "2026-11-30", done: false },
      { id: "3", dueDate: "2026-12-02", done: false },
      { id: "7", dueDate: "2026-12-20", done: false },
      { id: "4", done: false },
      { id: "5", dueDate: "2026-11-01", done: true },
    ], new Date(2026, 10, 29));
    expect(sections.overdue.map((item) => item.id)).toEqual(["1"]);
    expect(sections.today.map((item) => item.id)).toEqual(["2"]);
    expect(sections.tomorrow.map((item) => item.id)).toEqual(["6"]);
    expect(sections.week.map((item) => item.id)).toEqual(["3"]);
    expect(sections.later.map((item) => item.id)).toEqual(["7"]);
    expect(sections.none.map((item) => item.id)).toEqual(["4"]);
    expect(sections.done.map((item) => item.id)).toEqual(["5"]);
  });
});
