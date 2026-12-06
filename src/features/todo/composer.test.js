import { describe, expect, test } from "vitest";
import { todoComposer } from "./composer.js";

describe("todo add sheet", () => {
  test("opens a blank composer", () => {
    const next = todoComposer(undefined, { type: "open", who: "Rani" });
    expect(next.open).toBe(true);
    expect(next.text).toBe("");
    expect(next.who).toBe("Rani");
    expect(next.saved).toBeUndefined();
  });

  test("saves the task and closes", () => {
    const open = todoComposer(undefined, { type: "open", who: "Rani" });
    const typed = todoComposer(open, { type: "change", patch: { text: "Call the clinic", due: "2026-12-06", priority: "high" } });
    const saved = todoComposer(typed, { type: "save" });
    expect(saved.open).toBe(false);
    expect(saved.saved).toEqual({ id: "", text: "Call the clinic", due: "2026-12-06", priority: "high", who: "Rani" });
  });

  test("cancel closes without saving, and a blank task stays open", () => {
    const open = todoComposer(undefined, { type: "open", who: "Rani" });
    const typed = todoComposer(open, { type: "change", patch: { text: "Milk" } });
    expect(todoComposer(typed, { type: "cancel" })).toMatchObject({ open: false, text: "" });
    expect(todoComposer(typed, { type: "cancel" }).saved).toBeUndefined();
    const blank = todoComposer(open, { type: "change", patch: { text: "   " } });
    expect(todoComposer(blank, { type: "save" }).open).toBe(true);
    expect(todoComposer(blank, { type: "save" }).saved).toBeUndefined();
  });
});
