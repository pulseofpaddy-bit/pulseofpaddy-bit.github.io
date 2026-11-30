import { describe, expect, test } from "vitest";
import { memberLookupRecords, resolveSharedHouseholdKey } from "./householdKey.js";

const head = { email: "rani@gmail.com", role: "head" };
const spouse = { email: "spouse@gmail.com", role: "member" };

describe("resolveSharedHouseholdKey", () => {
  test("a spouse in the head's member list uses the head email, even if this phone thinks it is the head", () => {
    const resolved = resolveSharedHouseholdKey({
      myEmail: "spouse@gmail.com",
      role: "head",
      members: [head, { ...spouse, role: "head" }],
      lookupHeadKey: "",
    });
    expect(resolved.key).toBe("rani,gmail,com");
    expect(resolved.headEmail).toBe("rani@gmail.com");
  });

  test("a member_lookup head wins over this phone's own head role", () => {
    const resolved = resolveSharedHouseholdKey({
      myEmail: "spouse@gmail.com",
      role: "head",
      members: [],
      lookupHeadKey: "rani,gmail,com",
      lookupHeadEmail: "rani@gmail.com",
    });
    expect(resolved).toEqual({ key: "rani,gmail,com", headEmail: "rani@gmail.com" });
  });

  test("the real head keeps their own email key", () => {
    const resolved = resolveSharedHouseholdKey({
      myEmail: "rani@gmail.com",
      role: "head",
      members: [head, spouse],
      lookupHeadKey: "",
    });
    expect(resolved.key).toBe("rani,gmail,com");
    expect(resolved.headEmail).toBe("rani@gmail.com");
  });
});

describe("memberLookupRecords", () => {
  test("lists every member except the head", () => {
    expect(memberLookupRecords("rani@gmail.com", [head, spouse, { email: "", role: "member" }])).toEqual([
      { memberKey: "spouse,gmail,com", headKey: "rani,gmail,com", headEmail: "rani@gmail.com" },
    ]);
  });
});
