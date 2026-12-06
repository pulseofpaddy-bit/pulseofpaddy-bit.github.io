export const emptyComposer = { open: false, id: "", text: "", due: "", priority: "medium", who: "" };

export function todoComposer(state, action) {
  const current = state || emptyComposer;
  switch (action.type) {
    case "open":
      return { open: true, id: "", text: "", due: "", priority: "medium", who: action.who || "" };
    case "edit":
      return {
        open: true,
        id: action.item?.id || "",
        text: action.item?.text || "",
        due: action.item?.dueDate || "",
        priority: action.item?.priority || "medium",
        who: action.item?.assignee || "",
      };
    case "cancel":
      return { ...emptyComposer };
    case "change":
      return { ...current, ...(action.patch || {}) };
    case "save": {
      const text = String(current.text || "").trim();
      if (!text) return current;
      return {
        ...emptyComposer,
        saved: {
          id: current.id || "",
          text,
          due: current.due || "",
          priority: current.priority || "medium",
          who: current.who || "",
        },
      };
    }
    default:
      return current;
  }
}
