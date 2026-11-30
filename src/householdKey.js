import { emailKey } from "./rtdbPaths.js";

// Which household id both phones should use for shared lists.
// A lookup or a different head in Members.json wins over this phone's local role,
// so a spouse who created their own workspace still joins the head's list.
export function resolveSharedHouseholdKey({ myEmail, role, members, lookupHeadKey, lookupHeadEmail }) {
  const mine = emailKey(myEmail);
  const lookup = lookupHeadKey ? emailKey(lookupHeadKey) : "";
  if (lookup && mine && lookup !== mine) return { key: lookup, headEmail: lookupHeadEmail || "" };
  const others = Array.isArray(members) ? members : [];
  const otherHead = others.find((member) => member?.role === "head" && member.email && emailKey(member.email) !== mine);
  if (otherHead) return { key: emailKey(otherHead.email), headEmail: otherHead.email };
  if (role === "head" && mine) return { key: mine, headEmail: myEmail };
  const anyHead = others.find((member) => member?.role === "head" && member.email);
  if (anyHead) return { key: emailKey(anyHead.email), headEmail: anyHead.email };
  if (lookup) return { key: lookup, headEmail: "" };
  return { key: "", headEmail: "" };
}

export function memberLookupRecords(headEmail, members) {
  const headKey = emailKey(headEmail);
  if (!headKey) return [];
  return (Array.isArray(members) ? members : [])
    .filter((member) => member?.email && emailKey(member.email) !== headKey)
    .map((member) => ({
      memberKey: emailKey(member.email),
      headKey,
      headEmail,
    }));
}
