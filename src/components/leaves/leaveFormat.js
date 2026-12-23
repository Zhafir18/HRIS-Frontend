export const LEAVE_TYPES = {
  ANNUAL: "Annual leave",
  SICK: "Sick leave",
  UNPAID: "Unpaid leave",
  OTHER: "Other",
};

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // a calendar date, not a moment
  });

export const formatDays = (count) => `${count} ${Math.abs(count) === 1 ? "day" : "days"}`;
