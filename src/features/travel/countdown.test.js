import { describe, expect, test } from "vitest";
import { countdownLabel, daysUntil, tripGroups } from "./countdown.js";

describe("countdown", () => {
  const today = new Date(2026, 10, 29);
  test("counts whole local days", () => {
    expect(daysUntil("2026-12-02", today)).toBe(3);
    expect(countdownLabel("2026-11-29", today)).toBe("Today");
    expect(countdownLabel("2026-11-30", today)).toBe("Tomorrow");
    expect(countdownLabel("bad", today)).toBe("Date not set");
  });
  test("groups bookings that share a trip name", () => {
    const groups = tripGroups([
      { name: "Hyderabad", type: "Flight", date: "2026-12-02" },
      { name: "Hyderabad", type: "Hotel", date: "2026-12-02" },
      { name: "Detroit", type: "Flight", date: "2026-11-01" },
    ]);
    expect(groups.find((g) => g.name === "Hyderabad").bookings).toHaveLength(2);
    expect(groups.find((g) => g.name === "Detroit").start).toBe("2026-11-01");
  });
});
