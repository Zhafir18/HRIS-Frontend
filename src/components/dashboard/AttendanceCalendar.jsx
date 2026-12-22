import { useState, useRef, useEffect } from "react";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AttendanceCalendar({ attendance }) {
  const [activeTooltip, setActiveTooltip] = useState(null);
  const calendarRef = useRef(null);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const offset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const today = now.getDate();

  const getAttendanceForDay = (day) =>
    attendance.find((att) => new Date(att.log_in_time).getDate() === day);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setActiveTooltip(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={calendarRef}>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-ink-700">
          {now.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}
        </p>
        <div className="flex items-center gap-3 text-[11px] text-ink-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-emerald-500/70" />
            Present
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-ink-200" />
            Absent
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="pb-1 text-center text-[11px] font-medium text-ink-400"
          >
            {day[0]}
          </div>
        ))}

        {Array.from({ length: offset }).map((_, i) => (
          <div key={`offset-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const record = getAttendanceForDay(day);
          const isPresent = !!record;
          const isToday = day === today;
          const isPast = day < today;

          return (
            <div key={day} className="relative">
              <button
                type="button"
                disabled={!isPresent}
                onClick={() =>
                  setActiveTooltip(activeTooltip === day ? null : day)
                }
                className={`grid aspect-square w-full place-items-center rounded-md text-xs transition-colors ${
                  isPresent
                    ? "bg-emerald-50 font-medium text-emerald-700 hover:bg-emerald-100"
                    : isPast
                      ? "text-ink-300"
                      : "text-ink-400"
                } ${
                  isToday
                    ? "ring-1 ring-inset ring-brand-500 font-semibold text-brand-700"
                    : ""
                } ${isPresent ? "cursor-pointer" : "cursor-default"}`}
              >
                {day}
              </button>

              {activeTooltip === day && record && (
                <div className="absolute bottom-full left-1/2 z-40 mb-1.5 w-44 -translate-x-1/2 rounded-lg border border-ink-700 bg-ink-900 p-2.5 text-[11px] text-ink-200 shadow-pop">
                  <p className="mb-1.5 border-b border-ink-700 pb-1 font-medium text-white">
                    {day}{" "}
                    {now.toLocaleDateString("id-ID", {
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-ink-400">In</span>
                      <span className="tabular-nums">
                        {new Date(record.log_in_time).toLocaleTimeString(
                          "id-ID",
                          { hour: "2-digit", minute: "2-digit" },
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-400">Out</span>
                      <span className="tabular-nums">
                        {record.log_out_time
                          ? new Date(record.log_out_time).toLocaleTimeString(
                              "id-ID",
                              { hour: "2-digit", minute: "2-digit" },
                            )
                          : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-400">Status</span>
                      <span className="capitalize">{record.status}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
