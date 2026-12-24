/** Look of a filter button; one that is in use stands out. */
export const filterClass = (isUsed) =>
  `h-9 rounded-lg border px-2.5 text-sm transition-colors ${
    isUsed
      ? "border-brand-500 bg-brand-50 font-medium text-brand-700"
      : "border-ink-200 bg-surface text-ink-700 hover:border-ink-300"
  }`;
