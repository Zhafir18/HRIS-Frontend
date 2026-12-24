// How a page describes a filter for useFilters: which values from the address count.

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const isDate = (value) => {
  if (!DATE_ONLY.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

export const TEXT = { isValid: () => true };
export const ID = { isValid: (value) => UUID.test(value) };
export const DATE = { isValid: isDate };
export const ON = "1";
export const TOGGLE = { isValid: (value) => value === ON };

/** One of a list of options. initial is the choice when the page opens. */
export const choice = (options, initial = "") => ({
  isValid: (value) => options.some((option) => option.value === value),
  initial,
});

/** A choice that always has a value, such as the month of a recap. */
export const requiredChoice = (options, initial) => ({ ...choice(options, initial), isRequired: true });

export const REQUEST_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];
