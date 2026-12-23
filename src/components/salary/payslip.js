import { formatInstant } from "../attendance/workHours";

export const MAX_LINES = 30;

export const periodLabel = (year, month) =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// Slips from before paid_at existed only have the day of their last change.
export const paymentDate = ({ status, paid_at, updated_at }) =>
  status === "PAID" ? formatInstant(paid_at ?? updated_at) : "—";

// Deductions that depend on the base salary, in the order they are listed.
const SUGGESTIONS = [
  { kind: "absent", label: "Absent", days: "absent" },
  { kind: "unpaid", label: "Unpaid leave", days: "unpaid_leave" },
];

let lastId = 0;

/** A line in the form. kind marks a suggestion that follows the base salary. */
export const newLine = (fields) => ({ id: ++lastId, type: "EARNING", label: "", amount: "", kind: null, ...fields });

export const toLines = (items) =>
  items.map(({ type, label, amount }) =>
    newLine({
      type,
      label,
      amount: String(amount),
      kind:
        (type === "DEDUCTION" && SUGGESTIONS.find((item) => label.startsWith(`${item.label} (`))?.kind) || null,
    }),
  );

/**
 * Recalculates the suggested deductions for another base salary.
 * keptKinds are the suggestions someone changed or removed; those stay as they are.
 */
export const followBase = (lines, keptKinds, attendance, base) =>
  SUGGESTIONS.filter(({ kind }) => !keptKinds.includes(kind)).reduce((result, { kind, label, days }) => {
    const count = attendance[days];
    const workDays = attendance.work_days_in_month;
    const amount = workDays > 0 ? Math.round((base / workDays) * count) : 0;
    if (!(amount > 0)) return result.filter((line) => line.kind !== kind);
    if (result.some((line) => line.kind === kind)) {
      return result.map((line) => (line.kind === kind ? { ...line, amount: String(amount) } : line));
    }
    const line = newLine({
      type: "DEDUCTION",
      label: `${label} (${count} ${count === 1 ? "day" : "days"})`,
      amount: String(amount),
      kind,
    });
    const position = kind === "absent" ? 0 : result.findIndex((other) => other.kind === "absent") + 1;
    return [...result.slice(0, position), line, ...result.slice(position)];
  }, lines);

/** Base salary plus earnings minus deductions, in cents to avoid rounding drift. */
export const netPay = (base, lines) =>
  lines.reduce(
    (total, { type, amount }) => total + (type === "EARNING" ? 1 : -1) * Math.round(Number(amount) * 100),
    Math.round(Number(base) * 100),
  ) / 100;
