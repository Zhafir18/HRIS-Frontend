// What people type in a date or time field, and how the value is shown there.
// parse gives "" for text that is not (yet) a date or time.

const DAY_FIRST = /^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/;
const DIGITS = /^(\d{2})(\d{2})(\d{4})$/;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const toIso = (text) => {
  if (ISO.test(text)) return text;
  const [, day, month, year] = text.match(DAY_FIRST) ?? text.match(DIGITS) ?? [];
  return year ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}` : "";
};

// 31 February is refused or moved to March, depending on the browser.
const exists = (iso) => {
  const date = new Date(iso);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso);
};

export const DATE_TEXT = {
  placeholder: "DD/MM/YYYY",
  format: (value) => value.split("-").reverse().join("/"),
  parse: (text) => {
    const iso = toIso(text.trim());
    return iso && exists(iso) ? iso : "";
  },
  explain: (text) => (toIso(text.trim()) ? "This date does not exist." : "Use DD/MM/YYYY."),
};

const TIME = /^(\d{1,2})[:.]?(\d{2})?$/;
const FULL_TIME = /[:.]\d{2}$|^\d{4}$/;

export const TIME_TEXT = {
  placeholder: "HH:MM",
  format: (value) => value,
  // "8" may still become "8:30", so short forms count only once the typing is done.
  parse: (text, isDone) => {
    const trimmed = text.trim();
    if (!isDone && !FULL_TIME.test(trimmed)) return "";
    const [, hours, minutes = "00"] = trimmed.match(TIME) ?? [];
    return hours && Number(hours) < 24 && Number(minutes) < 60 ? `${hours.padStart(2, "0")}:${minutes}` : "";
  },
  explain: () => "Use HH:MM, 00:00 to 23:59.",
};
