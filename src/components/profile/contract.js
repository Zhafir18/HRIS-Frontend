import { wibDate } from "../attendance/workHours";

const DAY_MS = 24 * 60 * 60 * 1000;
const SOON_DAYS = 30; // for the colour; keep equal to CONTRACT_NOTICE_DAYS on the server

export const contractDaysLeft = (end) => Math.round((new Date(end) - new Date(wibDate())) / DAY_MS);

export const contractTimeLeft = (end) => {
  const days = contractDaysLeft(end);
  if (days === 0) return "ends today";
  const amount = `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"}`;
  return days > 0 ? `ends in ${amount}` : `ended ${amount} ago`;
};

export const contractColor = (end) => {
  const days = contractDaysLeft(end);
  if (days < 0) return "text-rose-600";
  return days <= SOON_DAYS ? "text-amber-700" : "text-ink-500";
};

export const CONTRACT_FILTERS = [
  { value: "attention", label: "Ending soon or ended" },
  { value: "within_90_days", label: "Ends within 90 days" },
  { value: "ended", label: "Already ended" },
];
