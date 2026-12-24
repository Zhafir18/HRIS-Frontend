// Calendar dates (YYYY-MM-DD) and months (YYYY-MM) have no time zone, so all of this counts in UTC.

/** The dates a calendar offers when a field sets no limits. */
export const EARLIEST = "1900-01-01";
export const LATEST = "2100-12-31";

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const shiftMonth = (month, by) => {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
};

export const daysOf = (month) => {
  const [year, number] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
};

/** The days of a month in weeks from Monday to Sunday, with null outside the month. */
export const weeksOf = (month) => {
  const days = daysOf(month);
  const cells = [...Array(weekdayIndex(days[0])).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
};

export const addDays = (date, by) => {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + by);
  return next.toISOString().slice(0, 10);
};

/** The same day in another month, or its last day if that month is shorter. */
export const addMonths = (date, by) => {
  const days = daysOf(shiftMonth(date.slice(0, 7), by));
  return days[Math.min(Number(date.slice(8)), days.length) - 1];
};

export const formatCalendar = (date, options) =>
  new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

export const monthLabel = (month) => formatCalendar(`${month}-01`, { month: "long", year: "numeric" });

export const weekdayIndex = (date) => (new Date(date).getUTCDay() + 6) % 7; // Monday = 0
