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
  test("groups overdue with today, and leaves undated tasks upcoming", () => {
    const sections = todoSections([
      { id: "1", dueDate: "2026-11-28", done: false },
      { id: "2", dueDate: "2026-11-29", done: false },
      { id: "3", dueDate: "2026-12-02", done: false },
      { id: "4", done: false },
      { id: "5", dueDate: "2026-11-01", done: true },
    ], new Date(2026, 10, 29));
    expect(sections.today.map((item) => item.id)).toEqual(["1", "2"]);
    expect(sections.upcoming.map((item) => item.id)).toEqual(["3", "4"]);
    expect(sections.done.map((item) => item.id)).toEqual(["5"]);
  });
});
