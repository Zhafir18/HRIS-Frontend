import { formatDate } from "../../store/TaskStore";
import { endsNextDay } from "../attendance/workHours";

const recorded = ({ current }) => {
  if (!current) return "No record";
  return current.check_out ? `${current.check_in} – ${current.check_out}` : `${current.check_in}, no check-out`;
};

// The API may send a decimal as text ("2.50").
export const formatDuration = (hours) => `${Number(Number(hours).toFixed(2))} h`;

/**
 * What differs between the two kinds of requests; list and review are shared.
 * details(row) gives one text per column, for the table and the review dialog.
 */
export const REQUEST_KINDS = {
  corrections: {
    path: "/attendance-corrections",
    name: "correction",
    emptyText: "No correction requests yet.",
    columns: ["Date", "On record", "Requested"],
    details: (row) => [
      formatDate(row.date),
      recorded(row),
      `${row.check_in} – ${row.check_out} (${row.work_mode})`,
    ],
  },
  overtime: {
    path: "/overtime",
    name: "overtime",
    canWithdraw: true, // an Admin may take back an approval
    emptyText: "No overtime requests yet.",
    columns: ["Date", "Time", "Hours"],
    details: (row) => [
      formatDate(row.date),
      `${row.start_time} – ${row.end_time}${endsNextDay(row.start_time, row.end_time) ? " (next day)" : ""}`,
      formatDuration(row.hours),
    ],
  },
};

export const REQUEST_TABS = [
  { id: "corrections", label: "Corrections" },
  { id: "overtime", label: "Overtime" },
];
