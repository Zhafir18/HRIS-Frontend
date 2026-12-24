import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import useLeaveStore from "../../store/LeaveStore";
import { wibDate } from "../attendance/workHours";
import CalendarDays from "./CalendarDays";
import MonthChoice from "./MonthChoice";
import { addMonths, monthLabel } from "./calendarDates";

const linkClass = "rounded-md px-2 py-1 text-sm font-medium transition-colors";

function Arrow({ label, path, isOff, onClick }) {
  return (
    // Not "disabled": that would drop the keyboard focus at the last month.
    <button
      type="button"
      aria-label={label}
      aria-disabled={isOff}
      onClick={isOff ? undefined : onClick}
      className="grid h-8 w-8 place-items-center rounded-lg text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-800 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-ink-300"
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
      </svg>
    </button>
  );
}

function HolidayNames({ holidays }) {
  return (
    <ul className="mt-auto flex flex-wrap gap-x-3 px-2 pt-1.5 text-xs leading-5 text-ink-600">
      {holidays.map(({ id, date, name }) => (
        <li key={id} className="min-w-0 break-words">
          <span className="font-semibold tabular-nums text-rose-600">{Number(date.slice(8))}</span> {name}
        </li>
      ))}
    </ul>
  );
}

/** Content of the date popover. start and end are the period to mark; one of them is the value. */
export default function Calendar({ ref, value, min, max, start, end, canClear, hasToday = true, onChoose }) {
  const clamp = (date) => (date < min ? min : date > max ? max : date);
  const today = wibDate();
  const [cursor, setCursor] = useState(() => clamp(value || start || end || today)); // the day for the keyboard
  const [shownValue, setShownValue] = useState(value);
  const [isChoosingMonth, setIsChoosingMonth] = useState(false);
  const holidays = useLeaveStore((s) => s.holidays);
  const loadHolidays = useLeaveStore((s) => s.loadHolidays);

  // Follows a date that is typed while the calendar is open.
  if (value !== shownValue) {
    setShownValue(value);
    if (value) setCursor(clamp(value));
  }

  useEffect(() => {
    loadHolidays();
  }, [loadHolidays]);

  // Changes what is shown without losing the focus when its button disappears.
  const update = (change) => {
    const root = ref.current;
    const hadFocus = root.contains(document.activeElement);
    flushSync(change);
    if (hadFocus && !root.contains(document.activeElement)) root.querySelector("[data-autofocus]").focus();
  };

  const focusDay = (date) => {
    flushSync(() => setCursor(clamp(date)));
    ref.current.querySelector("[data-autofocus]").focus();
  };

  const month = cursor.slice(0, 7);
  const inMonth = holidays.filter(({ date }) => date.startsWith(month));
  const turn = (by) => () => update(() => setCursor(clamp(addMonths(cursor, by))));

  return (
    <div ref={ref}>
      <div className="mb-2 flex items-center gap-1">
        <button
          type="button"
          aria-expanded={isChoosingMonth}
          onClick={() => update(() => setIsChoosingMonth(!isChoosingMonth))}
          className="mr-auto flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-semibold text-ink-900 transition-colors hover:bg-ink-100"
        >
          <span aria-live="polite">{monthLabel(month)}</span>
          <svg
            className={`h-4 w-4 text-ink-400 transition-transform ${isChoosingMonth ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </button>
        {!isChoosingMonth && (
          <>
            <Arrow label="Previous month" path="M15 19l-7-7 7-7" isOff={month <= min.slice(0, 7)} onClick={turn(-1)} />
            <Arrow label="Next month" path="M9 5l7 7-7 7" isOff={month >= max.slice(0, 7)} onClick={turn(1)} />
          </>
        )}
      </div>

      {/* Room for six weeks, so the popover does not jump from month to month. */}
      <div className="flex min-h-[248px] flex-col">
        {isChoosingMonth ? (
          <MonthChoice
            month={month}
            min={min}
            max={max}
            onYear={(year) => setCursor(clamp(addMonths(cursor, (year - Number(month.slice(0, 4))) * 12)))}
            onMonth={(by) =>
              update(() => {
                setCursor(clamp(addMonths(cursor, by)));
                setIsChoosingMonth(false);
              })
            }
          />
        ) : (
          <>
            <CalendarDays
              month={month}
              cursor={cursor}
              today={today}
              value={value}
              min={min}
              max={max}
              start={start}
              end={end}
              holidays={inMonth}
              onMove={focusDay}
              onChoose={onChoose}
            />
            {inMonth.length > 0 && <HolidayNames holidays={inMonth} />}
          </>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-ink-100 pt-2 empty:hidden">
        {hasToday && clamp(today) === today && (
          <button
            type="button"
            onClick={() => onChoose(today)}
            className={`${linkClass} text-brand-600 hover:bg-brand-50`}
          >
            Today
          </button>
        )}
        {canClear && (
          <button
            type="button"
            onClick={() => onChoose("")}
            className={`${linkClass} ml-auto text-ink-500 hover:bg-ink-100 hover:text-ink-800`}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
