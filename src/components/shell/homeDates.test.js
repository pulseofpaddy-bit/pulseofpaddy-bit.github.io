import { describe, expect, test } from "vitest";
import { completionRatio, localISODate, stripDays } from "./homeDates.js";

describe("stripDays", () => {
  test("starts at today and groups doctors, tasks, and travel by date", () => {
    const today = new Date(2026, 10, 29);
    const days = stripDays([
      { date: "2026-11-29", label: "Dentist", kind: "doctor" },
      { date: "2026-11-30", label: "Milk", kind: "todo" },
      { date: "2026-12-01", label: "Flight", kind: "travel" },
      { date: "2026-11-01", label: "Old", kind: "todo" },
    ], today, 3);
    expect(days.map((day) => day.key)).toEqual(["2026-11-29", "2026-11-30", "2026-12-01"]);
    expect(days[0].items.map((item) => item.label)).toEqual(["Dentist"]);
    expect(days[1].day).toBe(30);
    expect(days[2].month).toBe("DEC");
    expect(localISODate(today)).toBe("2026-11-29");
  });
});

describe("completionRatio", () => {
  test("uses finished work and is full when nothing is pending", () => {
    expect(completionRatio(1, 3)).toBe(0.25);
    expect(completionRatio(0, 0)).toBe(1);
    expect(completionRatio(0, 2)).toBe(0);
    expect(completionRatio(4, 0)).toBe(1);
  });
});
