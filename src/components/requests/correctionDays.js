import { formatCalendar } from "../ui/calendarDates";

/** How the status of a day is shown. */
export const DAY_STATUSES = {
  Present: { label: "Normal", tone: "success" },
  Late: { label: "Late", tone: "warning" },
  Absent: { label: "Absent", tone: "danger" },
  Leave: { label: "Leave", tone: "brand" },
  Weekend: { label: "Weekend", tone: "neutral" },
  Holiday: { label: "Holiday", tone: "neutral" },
  "Worked on day off": { label: "Day off", tone: "neutral" },
};

/** A weekend or holiday without attendance. */
export const isDayOff = ({ status }) => status === "Weekend" || status === "Holiday";

export const needsAttention = ({ status, no_check_out, is_pending }) =>
  !is_pending && (status === "Absent" || status === "Late" || no_check_out);

export const recordedTimes = ({ check_in, check_out }) =>
  check_in ? `${check_in} – ${check_out ?? "no check-out"}` : "Nothing recorded";

export const shortDay = (date) => formatCalendar(date, { weekday: "short", month: "short", day: "numeric" });

export const longDay = (date) => formatCalendar(date, { weekday: "long", month: "long", day: "numeric" });
