import { describe, expect, test } from "vitest";
import { isMarketingMail, isRealConfirmation, reservationKey, shouldRemoveSaved } from "./bookingMail.js";
import { partitionBookings } from "./countdown.js";

describe("reservation email filter", () => {
  test("drops promo ticket mail and keeps a real confirmation", () => {
    expect(isMarketingMail("$5 ticket to Now You See Me", "")).toBe(true);
    expect(isMarketingMail("$5 OFF a ticket to see ANACONDA in theatres", "")).toBe(true);
    expect(isMarketingMail("$5 ticket to SOLO MIO", "")).toBe(true);
    expect(isMarketingMail("Notification: Dollar Rent A Car - Detroit Car Rental @ Thu Feb 19", "")).toBe(true);
    expect(isMarketingMail("Your reservation at Radisson is confirmed", "Confirmation number 34789903")).toBe(false);
    expect(isRealConfirmation({
      name: "Radisson Cincinnati",
      date: "2026-05-07",
      confirmNo: "34789903",
    })).toBe(true);
    expect(isRealConfirmation({ name: "Flight confirmation DTW to ORD", date: "2026-12-10" })).toBe(true);
  });

  test("saved promos are removed and a hand-entered trip is kept", () => {
    expect(shouldRemoveSaved({ name: "$5 ticket to SOLO MIO", source: "gmail", date: "2026-03-01" })).toBe(true);
    expect(shouldRemoveSaved({
      name: "Hyderabad",
      date: "2026-12-10",
      type: "✈️ Flight",
    })).toBe(false);
  });

  test("uses the Firebase push id, not an email id that contains a dot", () => {
    expect(reservationKey("-Nabc123")).toBe("-Nabc123");
    expect(reservationKey("gmail_resv_rani@gmail.com_18")).toBe("");
  });
});

describe("upcoming bookings", () => {
  test("splits on the booking date in local calendar order", () => {
    const today = new Date(2026, 11, 6);
    const { upcoming, past } = partitionBookings([
      { id: "1", name: "Old rental", date: "2026-02-19" },
      { id: "2", name: "Hyderabad", date: "2026-12-10" },
      { id: "3", name: "Today flight", date: "2026-12-06" },
    ], today);
    expect(upcoming.map((item) => item.id)).toEqual(["2", "3"]);
    expect(past.map((item) => item.id)).toEqual(["1"]);
  });
});
