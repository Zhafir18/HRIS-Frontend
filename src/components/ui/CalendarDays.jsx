import { WEEKDAYS, addDays, addMonths, formatCalendar, monthLabel, weekdayIndex, weeksOf } from "./calendarDates";

const SUNDAY = 6;

/** The day a key moves to, or undefined for other keys. */
const target = (date, { key, shiftKey }) => {
  switch (key) {
    case "ArrowLeft":
      return addDays(date, -1);
    case "ArrowRight":
      return addDays(date, 1);
    case "ArrowUp":
      return addDays(date, -7);
    case "ArrowDown":
      return addDays(date, 7);
    case "Home":
      return addDays(date, -weekdayIndex(date));
    case "End":
      return addDays(date, SUNDAY - weekdayIndex(date));
    case "PageUp":
      return addMonths(date, shiftKey ? -12 : -1);
    case "PageDown":
      return addMonths(date, shiftKey ? 12 : 1);
  }
};

function Day({ date, holiday, isChosen, isToday, isCursor, isOff, onChoose }) {
  const label = formatCalendar(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const isRed = holiday || weekdayIndex(date) === SUNDAY;
  const color = isChosen
    ? "bg-brand-600 font-semibold text-white focus-visible:ring-white/70"
    : `hover:bg-ink-200/70 focus-visible:ring-brand-500 ${isRed ? "text-rose-600" : "text-ink-800"} ${isToday ? "font-semibold" : ""}`;

  return (
    <button
      type="button"
      disabled={isOff}
      tabIndex={isCursor ? 0 : -1}
      data-autofocus={isCursor || undefined}
      aria-label={holiday ? `${label}, ${holiday.name}` : label}
      aria-current={isToday ? "date" : undefined}
      title={holiday?.name}
      onClick={() => onChoose(date)}
      className={`relative h-9 w-full rounded-lg text-sm tabular-nums transition-colors focus-visible:ring-inset focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-35 ${color}`}
    >
      {Number(date.slice(8))}
      {isToday && (
        <span
          className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${isChosen ? "bg-white" : "bg-brand-500"}`}
        />
      )}
    </button>
  );
}

/** The days of a month. Sundays and holidays are red, as on a printed calendar. */
export default function CalendarDays({
  month,
  cursor,
  today,
  value,
  min,
  max,
  start,
  end,
  holidays,
  onMove,
  onChoose,
}) {
  const isPeriod = Boolean(start && end && start < end);

  const handleKey = (e) => {
    const next = target(cursor, e);
    if (!next) return;
    e.preventDefault();
    onMove(next);
  };

  const bandClass = (date, column) => {
    if (!isPeriod || date < start || date > end) return "";
    const isFirst = date === start || column === 0;
    const isLast = date === end || column === SUNDAY;
    return `bg-brand-100 ${isFirst ? "rounded-l-lg" : ""} ${isLast ? "rounded-r-lg" : ""}`;
  };

  return (
    <table role="grid" aria-label={monthLabel(month)} onKeyDown={handleKey} className="w-full table-fixed">
      <thead>
        <tr>
          {WEEKDAYS.map((weekday, i) => (
            <th
              key={weekday}
              scope="col"
              className={`h-7 text-[11px] font-medium ${i === SUNDAY ? "text-rose-600" : "text-ink-500"}`}
            >
              {weekday}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeksOf(month).map((week, i) => (
          <tr key={i}>
            {week.map((date, column) =>
              date ? (
                <td key={date} aria-selected={date === value} className="p-0 pb-0.5">
                  <div className={bandClass(date, column)}>
                    <Day
                      date={date}
                      holiday={holidays.find((holiday) => holiday.date === date)}
                      isChosen={date === value || (isPeriod && (date === start || date === end))}
                      isToday={date === today}
                      isCursor={date === cursor}
                      isOff={date < min || date > max}
                      onChoose={onChoose}
                    />
                  </div>
                </td>
              ) : (
                <td key={column} />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
