import { filterClass } from "./filterClass";

const ICONS = {
  chevron: "M6 9l6 6 6-6",
  calendar: "M8 3v3m8-3v3M4 9.5h16M6 5h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2z",
};

/** The button of a filter that opens a popover. */
export default function FilterButton({ icon = "chevron", isUsed, children, ...props }) {
  return (
    <button
      type="button"
      className={`flex w-full items-center justify-between gap-2 sm:max-w-[16rem] ${filterClass(isUsed)}`}
      {...props}
    >
      <span className="truncate">{children}</span>
      <svg className="h-4 w-4 shrink-0 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[icon]} />
      </svg>
    </button>
  );
}
