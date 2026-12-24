import { formatInstant } from "../attendance/workHours";

export const MAX_LINES = 30;

export const periodLabel = (year, month) =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/** "2026-12" as { year, month }, how the API takes it. */
export const splitMonth = (value) => {
  const [year, month] = value.split("-").map(Number);
  return { year, month };
};

export const monthLabel = (value) => {
  const { year, month } = splitMonth(value);
  return periodLabel(year, month);
};

// Slips from before paid_at existed only have the day of their last change.
export const paymentDate = ({ status, paid_at, updated_at }) =>
  status === "PAID" ? formatInstant(paid_at ?? updated_at) : "—";

// Deductions that depend on the base salary, in the order they are listed.
const SUGGESTIONS = [
  { kind: "not_employed", label: "Not employed", days: "not_employed" },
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
 * Whole rupiah per suggestion, rounded like the server: each line is the
 * difference between two rounded running totals, so together they never take
 * more than the base salary.
 */
const suggestedAmounts = (attendance, base) => {
  const cents = Math.round(base * 100);
  const workDays = attendance.work_days_in_month;
  const upTo = (days) => (workDays > 0 ? Math.round((cents * days) / (workDays * 100)) : 0);
  let counted = 0;
  return SUGGESTIONS.map(({ days }) => {
    const before = upTo(counted);
    counted += attendance[days] ?? 0;
    return upTo(counted) - before;
  });
};

/**
 * Recalculates the suggested deductions for another base salary.
 * keptKinds are the suggestions someone changed or removed; those stay as they are.
 * labels has the new names of suggestions that were only renamed.
 */
export const followBase = ({ lines, keptKinds, labels, attendance, base }) => {
  const amounts = suggestedAmounts(attendance, base);
  return SUGGESTIONS.reduce((result, { kind, label, days }, i) => {
    if (keptKinds.includes(kind)) return result;
    if (!(amounts[i] > 0)) return result.filter((line) => line.kind !== kind);
    const amount = String(amounts[i]);
    if (result.some((line) => line.kind === kind)) {
      return result.map((line) => (line.kind === kind ? { ...line, amount } : line));
    }
    const count = attendance[days];
    const line = newLine({
      type: "DEDUCTION",
      label: labels[kind] ?? `${label} (${count} ${count === 1 ? "day" : "days"})`,
      amount,
      kind,
    });
    const earlier = SUGGESTIONS.slice(0, i).map((item) => item.kind);
    const position = result.findLastIndex((other) => earlier.includes(other.kind)) + 1;
    return [...result.slice(0, position), line, ...result.slice(position)];
  }, lines);
};

/** A form line for the API. An absence deduction also lowers the taxed income. */
export const toItem = ({ type, label, amount, kind }) => ({
  type,
  label: label.trim(),
  amount: Number(amount),
  ...(kind && type === "DEDUCTION" && { kind: "ATTENDANCE" }),
});

/** Base salary plus earnings minus deductions, in cents to avoid rounding drift. */
export const netPay = (base, lines) =>
  lines.reduce(
    (total, { type, amount }) => total + (type === "EARNING" ? 1 : -1) * Math.round(Number(amount) * 100),
    Math.round(Number(base) * 100),
  ) / 100;
