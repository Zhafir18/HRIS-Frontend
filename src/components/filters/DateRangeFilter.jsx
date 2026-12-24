import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { wibDate } from "../attendance/workHours";
import Calendar from "../ui/Calendar";
import Popover from "../ui/Popover";
import { EARLIEST, LATEST, daysOf, shiftMonth } from "../ui/calendarDates";
import { DATE_TEXT } from "../ui/pickerText";
import FilterButton from "./FilterButton";

const wholeMonth = (month) => {
  const days = daysOf(month);
  return { from: days[0], to: days.at(-1) };
};

const quickChoices = () => {
  const today = wibDate();
  const month = today.slice(0, 7);
  return [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: wibDate(-6), to: today },
    { label: "This month", ...wholeMonth(month) },
    { label: "Last month", ...wholeMonth(shiftMonth(month, -1)) },
  ];
};

const textOf = (from, to) => {
  if (!from) return "All dates";
  return from === to ? DATE_TEXT.format(from) : `${DATE_TEXT.format(from)} – ${DATE_TEXT.format(to)}`;
};

/** Period with a calendar: the first and the last day, or one of the quick choices. */
export default function DateRangeFilter({ from, to, onChange, label = "Dates" }) {
  const dialogId = useId();
  const anchorRef = useRef(null);
  const calendarRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [first, setFirst] = useState(""); // chosen while the last day is still open

  const open = () => {
    flushSync(() => {
      setFirst("");
      setIsOpen(true);
    });
    calendarRef.current.querySelector("[data-autofocus]").focus();
  };

  const close = () => {
    setIsOpen(false);
    anchorRef.current.querySelector("button").focus();
  };

  const finish = (start, end) => {
    close();
    if (start !== from || end !== to) onChange({ from: start, to: end });
  };

  const choose = (date) => {
    if (!date) finish("", "");
    else if (!first) setFirst(date);
    else finish(...[first, date].sort());
  };

  return (
    <div ref={anchorRef} className="relative w-full min-w-0 sm:w-auto">
      <FilterButton
        icon="calendar"
        isUsed={Boolean(from)}
        onClick={() => (isOpen ? close() : open())}
        aria-label={`${label}: ${textOf(from, to)}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? dialogId : undefined}
      >
        {textOf(from, to)}
      </FilterButton>
      {isOpen && (
        <Popover
          anchorRef={anchorRef}
          onEscape={close}
          onDismiss={() => setIsOpen(false)}
          id={dialogId}
          role="dialog"
          aria-label={label}
          className="w-[306px] p-3"
        >
          <div className="mb-2 grid grid-cols-2 gap-1.5">
            {quickChoices().map((quick) => {
              const isChosen = quick.from === from && quick.to === to;
              return (
                <button
                  key={quick.label}
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => finish(quick.from, quick.to)}
                  className={`h-8 rounded-lg text-sm transition-colors ${
                    isChosen ? "bg-brand-50 font-medium text-brand-700" : "bg-ink-100 text-ink-700 hover:bg-ink-200/70"
                  }`}
                >
                  {quick.label}
                </button>
              );
            })}
          </div>
          <p role="status" className="px-2 pb-1 text-xs text-ink-500">
            {first ? `From ${DATE_TEXT.format(first)}. Now choose the last day.` : "Choose the first day."}
          </p>
          <Calendar
            ref={calendarRef}
            value={first || to}
            min={EARLIEST}
            max={LATEST}
            start={first || from}
            end={first || to}
            hasToday={false}
            canClear={Boolean(from)}
            onChoose={choose}
          />
        </Popover>
      )}
    </div>
  );
}
