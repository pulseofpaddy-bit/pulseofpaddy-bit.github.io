import { describe, expect, test } from "vitest";
import { applyMail, classifyPaymentMail, dueReminderCount, groupReminders, safeBillId } from "./paymentMail.js";

const utility = [
  "Your DTE Energy bill is ready",
  "Amount due: $86.40. Due date: May 2, 2026.",
];

describe("payment email parsing", () => {
  test("reads the due date in the message, not a statement date", () => {
    const mail = classifyPaymentMail(
      "Your Chase statement is ready",
      "Statement date: March 20, 2026. Payment due date: April 15, 2026. Total amount due: $245.18. Minimum payment due: $35.00. Card ending 4242.",
    );
    expect(mail.kind).toBe("due");
    expect(mail.payee).toBe("Chase");
    expect(mail.dueDate).toBe("2026-04-15");
    expect(mail.amount).toBe(245.18);
    expect(mail.minDue).toBe(35);
    expect(mail.category).toBe("Credit Card");
    expect(mail.cardLast4).toBe("4242");
  });

  test("keeps a utility bill and flags autopay", () => {
    expect(classifyPaymentMail(...utility).dueDate).toBe("2026-05-02");
    const autopay = classifyPaymentMail(
      "Autopay scheduled for Verizon",
      "Your automatic payment of $80.00 will be withdrawn on June 12, 2026.",
    );
    expect(autopay.autopay).toBe(true);
    expect(autopay.dueDate).toBe("2026-06-12");
    expect(autopay.amount).toBe(80);
  });

  test("skips promos and mail with no due date", () => {
    expect(classifyPaymentMail("Earn 5% off your next bill", "Unsubscribe. Limited-time offer.")).toBeNull();
    expect(classifyPaymentMail("Your bill", "Thanks for being a customer.")).toBeNull();
  });

  test("ids never contain a dot", () => {
    expect(safeBillId("18abc", "chase.com", "2026-04-15")).toBe("bill_18abc");
    expect(safeBillId("user@gmail.com", "A.B", "2026-04-15")).toBe("bill_usergmailcom");
    expect(safeBillId("", "a.b@c", "2026-04-15")).toBe("bill_a-b-c_20260415");
    expect(safeBillId("", "a.b@c", "2026-04-15")).not.toMatch(/[.#@[\]/]/);
  });
});

describe("reminder sync rules", () => {
  test("a deleted email bill does not return, and a thank-you marks the match paid", () => {
    const first = classifyPaymentMail(...utility);
    first.messageId = "abc123";
    const edited = applyMail([], [first], []);
    edited[0].amount = 90;
    const again = applyMail(edited, [first], []);
    expect(again).toHaveLength(1);
    expect(again[0].amount).toBe(90);
    const gone = applyMail(again, [first], [{ id: again[0].id, gmailId: again[0].gmailId, dedupe: "dteenergy|2026-05-02" }]);
    expect(gone).toHaveLength(0);
    const open = applyMail([], [first], []);
    const paid = classifyPaymentMail("Thank you for your payment", "We received your payment of $86.40 to DTE Energy.");
    paid.messageId = "paid1";
    expect(applyMail(open, [paid], [])[0].paid).toBe(true);
  });

  test("shows only this month and next month", () => {
    const today = "2026-12-06";
    const saved = [
      { id: "1", name: "Old", dueDate: "2026-11-01", paid: false, amount: 1 },
      { id: "early", name: "Early", dueDate: "2026-12-01", paid: false, amount: 5 },
      { id: "2", name: "Now", dueDate: "2026-12-20", paid: false, amount: 2 },
      { id: "3", name: "Later", dueDate: "2027-01-04", paid: false, amount: 3 },
      { id: "4", name: "Settled", dueDate: "2026-11-02", paid: true, amount: 4 },
      { id: "5", name: "Far", dueDate: "2027-02-01", paid: false, amount: 6 },
    ];
    const grouped = groupReminders(saved, today);
    expect(grouped.months.map((month) => month.label)).toEqual(["This month", "Next month"]);
    expect(grouped.months[0].items.map((item) => item.id)).toEqual(["early", "2"]);
    expect(grouped.months[1].items.map((item) => item.id)).toEqual(["3"]);
    expect(dueReminderCount(grouped)).toBe(3);
    expect(saved).toHaveLength(6);
  });
});
