import { describe, expect, test } from "vitest";
import { addStore, clearDoneItems, removeStore, storeItemCount } from "./stores.js";

const stores = [
  { id: "all", label: "All" },
  { id: "Walmart", label: "Walmart" },
];

describe("grocery menu actions", () => {
  test("adds a store and ignores a blank or duplicate name", () => {
    const added = addStore(stores, "Target", "#CC0000");
    expect(added.map((store) => store.id)).toEqual(["all", "Walmart", "Target"]);
    expect(addStore(stores, "  ")).toBe(stores);
    expect(addStore(added, "walmart")).toBe(added);
  });

  test("deletes a store but never the All chip", () => {
    expect(removeStore(stores, "Walmart").map((store) => store.id)).toEqual(["all"]);
    expect(removeStore(stores, "all")).toEqual(stores);
  });

  test("counts items before a store delete and clears only checked rows", () => {
    const items = [
      { id: "1", text: "Milk", store: "Walmart", done: false },
      { id: "2", text: "Soap", store: "Walmart", done: true },
      { id: "3", text: "Rice", store: "Target", done: true },
    ];
    expect(storeItemCount(items, "Walmart")).toBe(2);
    expect(storeItemCount(items, "Costco")).toBe(0);
    expect(clearDoneItems(items).map((item) => item.id)).toEqual(["1"]);
  });
});
