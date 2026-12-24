const MINUTES_A_DAY = 24 * 60;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const toTime = (minutes) =>
  [Math.floor(minutes / 60) % 24, minutes % 60].map((part) => String(part).padStart(2, "0")).join(":");

export const formatHours = ({ start_time, end_time }) => `${start_time} – ${end_time} WIB`;

/** The first check-in time that counts as late. */
export const lateFrom = ({ start_time, grace_minutes }) =>
  toTime(toMinutes(start_time) + Number(grace_minutes));

/** Hours between two times; an end at or before the start is on the next day. */
export const hoursBetween = (start, end) => {
  const minutes = toMinutes(end) - toMinutes(start);
  return (minutes > 0 ? minutes : minutes + MINUTES_A_DAY) / 60;
};

export const endsNextDay = (start, end) => toMinutes(end) <= toMinutes(start);

/** Date of a moment, such as created_at, in WIB. */
export const formatInstant = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

/** YYYY-MM-DD of a moment in WIB, whatever the time zone of the device. */
export const wibDay = (value) => new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

/** Today in WIB as YYYY-MM-DD, or another day counted from it. */
export const wibDate = (daysFromToday = 0) => wibDay(Date.now() + daysFromToday * 24 * 60 * 60 * 1000);

/** The last months as YYYY-MM, newest first. ahead adds months after the current one. */
export const recentMonths = (count, ahead = 0) => {
  const [year, month] = wibDate().split("-").map(Number);
  return Array.from({ length: count + ahead }, (_, i) =>
    new Date(Date.UTC(year, month - 1 + ahead - i, 1)).toISOString().slice(0, 7),
  );
};

/** Hours with at most two decimals. The API may send them as text ("2.50"). */
export const roundHours = (hours) => Number(Number(hours).toFixed(2));
