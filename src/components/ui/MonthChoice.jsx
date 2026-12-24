import { useEffect, useRef } from "react";
import { formatCalendar } from "./calendarDates";

const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const COLUMNS = 3;

const moveFocus = (columns) => (e) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key];
  if (!step) return;
  e.preventDefault();
  const buttons = [...e.currentTarget.querySelectorAll("button:enabled")];
  buttons[buttons.indexOf(document.activeElement) + step]?.focus();
};

function Choice({ isChosen, className, ...props }) {
  return (
    <button
      type="button"
      tabIndex={isChosen ? 0 : -1}
      aria-pressed={isChosen}
      className={`rounded-lg text-sm tabular-nums transition-colors focus-visible:ring-inset focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-35 ${className} ${
        isChosen ? "bg-brand-600 font-semibold text-white focus-visible:ring-white/70" : "text-ink-700 hover:bg-ink-100 focus-visible:ring-brand-500"
      }`}
      {...props}
    />
  );
}

/** Year and month side by side, for dates that are far away. */
export default function MonthChoice({ month, min, max, onYear, onMonth }) {
  const yearsRef = useRef(null);
  const year = Number(month.slice(0, 4));
  const firstYear = Number(min.slice(0, 4));
  const years = Array.from({ length: Number(max.slice(0, 4)) - firstYear + 1 }, (_, i) => firstYear + i);

  useEffect(() => {
    const list = yearsRef.current;
    const chosen = list.querySelector('[aria-pressed="true"]');
    list.scrollTop = chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2;
  }, []);

  return (
    <div className="flex h-[248px] gap-3">
      <div
        ref={yearsRef}
        role="group"
        aria-label="Year"
        onKeyDown={moveFocus(1)}
        className="relative w-20 shrink-0 space-y-0.5 overflow-y-auto overscroll-contain border-r border-ink-100 pr-2 [scrollbar-width:thin]"
      >
        {years.map((value) => (
          <Choice key={value} isChosen={value === year} className="block h-9 w-full" onClick={() => onYear(value)}>
            {value}
          </Choice>
        ))}
      </div>
      <div
        role="group"
        aria-label="Month"
        onKeyDown={moveFocus(COLUMNS)}
        className="grid flex-1 grid-cols-3 content-around gap-x-1"
      >
        {MONTHS.map((number, i) => {
          const value = `${year}-${number}`;
          return (
            <Choice
              key={number}
              isChosen={value === month}
              data-autofocus={value === month || undefined}
              className="h-10"
              disabled={value < min.slice(0, 7) || value > max.slice(0, 7)}
              aria-label={formatCalendar(value, { month: "long" })}
              onClick={() => onMonth(i + 1 - Number(month.slice(5)))}
            >
              {formatCalendar(value, { month: "short" })}
            </Choice>
          );
        })}
      </div>
    </div>
  );
}
