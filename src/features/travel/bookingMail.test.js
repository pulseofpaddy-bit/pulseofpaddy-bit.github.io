import { describe, expect, test } from "vitest";
import { extractBookingDate, isMarketingMail, isRealConfirmation, parseBookingDate, reservationKey, shouldRemoveSaved, TRAVEL_QUERIES, TRAVEL_QUERY_LIMIT } from "./bookingMail.js";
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

  test("an unsubscribe footer does not drop a real confirmation", () => {
    const flight = "Confirmation number ABC123. E-ticket 0161234567890. Total $420.00. Depart Dec 24, 2026. Unsubscribe from these emails.";
    expect(isMarketingMail("Your flight confirmation", flight)).toBe(false);
    expect(isMarketingMail("Your reservation at Radisson is confirmed", "Confirmation number 34789903. Check-in May 7, 2026. Unsubscribe")).toBe(false);
    expect(isMarketingMail("Hertz rental confirmation", "Confirmation number H99881. Pick-up 12/24/2026. To unsubscribe click here.")).toBe(false);
    expect(isMarketingMail("Your tickets", "Order confirmation. Event date December 24, 2026. Confirmation number EVT44521. Unsubscribe")).toBe(false);
    expect(shouldRemoveSaved({
      name: "Your flight confirmation",
      date: "2026-12-24",
      confirmNo: "ABC123",
      source: "gmail",
      notes: "DTW → ORD",
    })).toBe(false);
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

describe("booking dates", () => {
  const now = new Date(2026, 11, 19);

  test("reads labeled travel dates in the common formats", () => {
    expect(extractBookingDate("Your itinerary", "Depart: Dec 24, 2026", now)).toBe("2026-12-24");
    expect(extractBookingDate("Trip", "Departure December 24, 2026", now)).toBe("2026-12-24");
    expect(extractBookingDate("Rental", "Pick-up: 24 Dec 2026", now)).toBe("2026-12-24");
    expect(extractBookingDate("Flight", "Outbound Thu, Dec 24", now)).toBe("2026-12-24");
    expect(extractBookingDate("Event", "Event date: 12/24/2026", now)).toBe("2026-12-24");
    expect(extractBookingDate("Stay", "Check-in: 2026-12-24", now)).toBe("2026-12-24");
    expect(parseBookingDate("2026-12-24", now)).toBe("2026-12-24");
  });

  test("keeps a hotel check-in ahead of check-out and ignores a copyright year", () => {
    expect(extractBookingDate(
      "Your reservation at Radisson is confirmed",
      "Check-in: Thu, May 7, 2026\nCheck-out: Sat, May 9, 2026\n© 2024 Radisson. All rights reserved.",
      now,
    )).toBe("2026-05-07");
    expect(extractBookingDate("Hello", "© 2024 Example Air. All rights reserved.", now)).toBe("");
  });
});

describe("gmail search", () => {
  test("looks past promotions and reads up to 25 messages", () => {
    const joined = TRAVEL_QUERIES.map((item) => item.q).join(" ");
    expect(joined).toContain("itinerary");
    expect(joined).toContain("hertz");
    expect(joined).toContain("ticketmaster");
    expect(joined).toContain("airbnb");
    expect(TRAVEL_QUERIES.every((item) => item.q.includes("-category:promotions") && item.q.includes("-category:social"))).toBe(true);
    expect(TRAVEL_QUERY_LIMIT).toBe(25);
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
