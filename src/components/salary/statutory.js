const monthName = (month) =>
  new Date(Date.UTC(2000, month - 1, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });

const NOTICES = {
  NO_TAX_STATUS: () => "No tax status is set, so PPh 21 is calculated as TK/0. Set it under Details on the Employees page.",
  TAX_STATUS_CHANGED: () =>
    "The tax status changed during the year. The status on 1 January counts for the whole year, so check it under Details on the Employees page.",
  NO_BPJS: () => "The pay is lower than the BPJS share, so nothing is deducted for BPJS.",
  TAX_MONTHS_MISSING: ({ months }) =>
    `PPh 21 for the whole year is not included, because these months have no tax data: ${months.map(monthName).join(", ")}. Add it by hand.`,
};

const SHORT_NOTICES = {
  NO_TAX_STATUS: "No tax status, uses TK/0",
  TAX_STATUS_CHANGED: "Tax status changed this year",
  NO_BPJS: "Pay too low for BPJS",
  TAX_MONTHS_MISSING: "PPh 21 not included",
};

export const noticeText = (notice) => NOTICES[notice.code]?.(notice) ?? notice.code;
export const shortNotice = ({ code }) => SHORT_NOTICES[code] ?? code;
