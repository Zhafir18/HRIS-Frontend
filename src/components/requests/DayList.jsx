import { useEffect, useRef } from "react";
import { filterClass } from "../filters/filterClass";
import Badge from "../ui/Badge";
import { DAY_STATUSES, isDayOff, needsAttention, recordedTimes, shortDay } from "./correctionDays";

function DayRow({ day, onPick }) {
  const { date, status, work_mode, holiday, no_check_out, is_pending } = day;
  const { label, tone } = DAY_STATUSES[status];

  return (
    <li>
      <button
        type="button"
        data-date={date}
        disabled={is_pending}
        onClick={() => onPick(day)}
        className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors enabled:hover:bg-ink-50 disabled:cursor-not-allowed"
      >
        <span className="min-w-0">
          <span className={`block text-sm font-medium ${is_pending ? "text-ink-500" : "text-ink-900"}`}>
            {shortDay(date)}
          </span>
          <span className="block break-words text-sm tabular-nums text-ink-500">
            {holiday ? `${holiday}. ` : ""}
            {recordedTimes(day)}
            {work_mode && ` (${work_mode})`}
          </span>
        </span>
        <span className="flex shrink-0 flex-wrap justify-end gap-1">
          {is_pending ? (
            <Badge tone="warning">Pending</Badge>
          ) : (
            <>
              {no_check_out && <Badge tone="danger">No check-out</Badge>}
              {/* "Normal" next to a missing check-out would contradict it. */}
              {!(no_check_out && status === "Present") && <Badge tone={tone}>{label}</Badge>}
            </>
          )}
        </span>
      </button>
    </li>
  );
}

/** view: { onlyAttention, withDaysOff }. lastDate gets the focus when the list comes back. */
export default function DayList({ days, view, onView, lastDate, onPick }) {
  const listRef = useRef(null);
  const lastDateRef = useRef(lastDate);

  useEffect(() => {
    if (lastDateRef.current) listRef.current?.querySelector(`[data-date="${lastDateRef.current}"]`)?.focus();
  }, []);

  const attention = days.filter(needsAttention);
  const usual = view.withDaysOff ? days : days.filter((day) => !isDayOff(day));
  const shown = view.onlyAttention ? attention : usual;
  const choices = [
    { onlyAttention: false, label: "All days", count: usual.length },
    { onlyAttention: true, label: "Needs attention", count: attention.length },
  ];

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Days" className="flex flex-wrap gap-2">
        {choices.map(({ onlyAttention, label, count }) => (
          <button
            key={label}
            type="button"
            aria-pressed={view.onlyAttention === onlyAttention}
            onClick={() => onView({ ...view, onlyAttention })}
            className={filterClass(view.onlyAttention === onlyAttention)}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {shown.length > 0 ? (
        <ul ref={listRef} className="divide-y divide-ink-100 overflow-hidden rounded-lg border border-ink-200">
          {shown.map((day) => (
            <DayRow key={day.date} day={day} onPick={onPick} />
          ))}
        </ul>
      ) : (
        <p className="py-6 text-center text-sm text-ink-500">
          {view.onlyAttention ? "No absent, late or unfinished days." : "No working days to correct yet."}
        </p>
      )}

      {!view.onlyAttention && days.some(isDayOff) && (
        <button
          type="button"
          aria-pressed={view.withDaysOff}
          onClick={() => onView({ ...view, withDaysOff: !view.withDaysOff })}
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          {view.withDaysOff ? "Hide weekends and holidays" : "Another day? Show weekends and holidays"}
        </button>
      )}
    </div>
  );
}
