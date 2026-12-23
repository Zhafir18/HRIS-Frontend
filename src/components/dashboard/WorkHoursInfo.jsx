import { useEffect } from "react";
import { formatDate } from "../../store/TaskStore";
import useWorkScheduleStore from "../../store/WorkScheduleStore";
import { formatHours, lateFrom } from "../attendance/workHours";

/** Today's work hours; stays hidden while they are unknown. */
export default function WorkHoursInfo() {
  const { current, upcoming, fetchSchedule } = useWorkScheduleStore();

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  if (!current) return null;

  return (
    <div className="rounded-lg bg-ink-50 px-4 py-3 text-sm text-ink-600">
      <p>
        Work hours <span className="font-medium tabular-nums text-ink-900">{formatHours(current)}</span>, Monday
        to Friday. Checking in at {lateFrom(current)} WIB or later counts as late
        {current.grace_minutes > 0 && ` (${current.grace_minutes} minutes grace)`}.
      </p>
      {upcoming && (
        <p className="mt-1 text-ink-500">
          From {formatDate(upcoming.effective_from)}: {formatHours(upcoming)}, late from {lateFrom(upcoming)}.
        </p>
      )}
    </div>
  );
}
