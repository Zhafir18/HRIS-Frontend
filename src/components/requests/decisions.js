import { LEAVE_TYPES, formatDate, formatDays } from "../leaves/leaveFormat";
import { REQUEST_KINDS } from "./requestKinds";

export const APPROVE = {
  status: "APPROVED",
  label: "Approve",
  done: "Request approved",
  variant: "success",
  className: "text-emerald-700 hover:bg-emerald-50",
};
export const REJECT = {
  status: "REJECTED",
  label: "Reject",
  done: "Request rejected",
  variant: "danger",
  className: "text-rose-600 hover:bg-rose-50",
};

export const leaveDates = ({ start_date, end_date }) => `${formatDate(start_date)} – ${formatDate(end_date)}`;

/** [label, text] pairs that describe a request of any kind ("leave" or one of REQUEST_KINDS). */
export const decisionRows = (kind, row) => {
  if (kind === "leave") {
    return [
      ["Employee", row.user?.username],
      ["Type", LEAVE_TYPES[row.type] || row.type],
      ["Dates", leaveDates(row)],
      row.work_days != null && ["Working days", formatDays(row.work_days)],
      row.also_off?.length > 0 && ["Also off", row.also_off.join(", ")],
      ["Reason", row.reason],
    ].filter(Boolean);
  }
  const { columns, details } = REQUEST_KINDS[kind];
  return [["Employee", row.user?.username], ...details(row).map((text, i) => [columns[i], text]), ["Reason", row.reason]];
};
