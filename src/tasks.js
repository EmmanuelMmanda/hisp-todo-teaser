export const isDone = (value) =>
  value.completed === true || value.completed === "true";
export const status = (value) =>
  isDone(value) ? "Completed" : "Not completed";
export const updated = (value) => {
  const stamp = value.lastUpdated || value.created || "";
  // Earlier records sometimes use a single-digit day and a space before the time.
  const parsed =
    typeof stamp === "string"
      ? stamp.replace(/^(\d{4}-\d{2}-)(\d) /, "$10$2T").replace(" ", "T")
      : stamp;
  return Date.parse(parsed) || 0;
};
export const formatDate = (value, month = "short") =>
  updated(value)
    ? "Updated " +
      new Date(updated(value)).toLocaleDateString("en-GB", {
        day: "numeric",
        month,
        year: "numeric",
      })
    : "No update date";
export const newId = () =>
  "Todo-" +
  [...crypto.getRandomValues(new Uint8Array(12))]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
