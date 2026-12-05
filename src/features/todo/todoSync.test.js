import { describe, expect, test } from "vitest";
import { mergeTodos, openTaskCount } from "./todoSync.js";
import { todoSections } from "./naturalDue.js";

describe("mergeTodos", () => {
  test("a deleted task does not come back from Drive or Firebase", () => {
    const local = [{ id: "keep", text: "Milk", createdAt: 2 }];
    const remote = [
      { id: "keep", text: "Milk", fbId: "a", createdAt: 2 },
      { id: "gone", text: "Mango liquor", fbId: "b", createdAt: 1, dueDate: "2026-05-08" },
    ];
    const merged = mergeTodos(local, remote, ["gone"]);
    expect(merged.map((item) => item.id)).toEqual(["keep"]);
    expect(mergeTodos([], remote, ["gone", "keep"])).toEqual([]);
  });

  test("keeps a done flag from this phone when the remote copy is still open", () => {
    const merged = mergeTodos(
      [{ id: "t", text: "Bank", done: true, fbId: "a", createdAt: 3 }],
      [{ id: "t", text: "Bank", done: false, fbId: "a", createdAt: 3 }],
      [],
    );
    expect(merged[0].done).toBe(true);
  });
});

describe("open task count", () => {
  test("matches the groups after a delete", () => {
    const sections = todoSections([
      { id: "1", dueDate: "2026-05-08", done: false },
    ], new Date(2026, 10, 30));
    expect(openTaskCount(sections)).toBe(1);
    expect(openTaskCount(todoSections([], new Date(2026, 10, 30)))).toBe(0);
  });
});
