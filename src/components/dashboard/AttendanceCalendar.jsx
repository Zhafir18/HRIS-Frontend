import { useState, useRef, useEffect } from "react";
import LocationMap from "./LocationMap";
import { resolveAssetUrl } from "../../api/config";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const formatTime = (value) =>
  value
    ? new Date(value).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

/**
 * AttendanceCalendar — month grid of the current month.
 * Clicking a day that has a record opens a detail panel *below* the grid
 * (instead of a floating tooltip inside the cell) so the information is never
 * clipped by the card's `overflow-hidden` or the viewport edge.
 */
export default function AttendanceCalendar({ attendance = [] }) {
  const [selectedDay, setSelectedDay] = useState(null);
  const calendarRef = useRef(null);
  const detailRef = useRef(null);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const offset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const today = now.getDate();
  const monthLabel = now.toLocaleDateString("id-ID", {
    month: "short",
    year: "numeric",
  });

  const records = Array.isArray(attendance) ? attendance : [];

  const getAttendanceForDay = (day) =>
    records.find((att) => {
      if (!att?.log_in_time) return false;
      const date = new Date(att.log_in_time);
      return (
        date.getFullYear() === year &&
        date.getMonth() === month &&
        date.getDate() === day
      );
    });

  const selectedRecord =
    selectedDay !== null ? getAttendanceForDay(selectedDay) : null;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target)) {
        setSelectedDay(null);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setSelectedDay(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSelect = (day) => {
    setSelectedDay((current) => (current === day ? null : day));
    // Make sure the detail panel is visible after the grid on small screens.
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  };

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
          const isSelected = selectedDay === day && isPresent;

          return (
            <button
              key={day}
              type="button"
              disabled={!isPresent}
              aria-pressed={isPresent ? isSelected : undefined}
              title={isPresent ? "Lihat detail absensi" : undefined}
              onClick={() => handleSelect(day)}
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
              } ${
                isSelected ? "ring-2 ring-inset ring-emerald-600" : ""
              } ${isPresent ? "cursor-pointer" : "cursor-default"}`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {selectedRecord && (
        <div
          ref={detailRef}
          className="mt-4 rounded-lg border border-ink-700 bg-ink-900 p-3 text-[11px] text-ink-200 shadow-pop"
        >
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-ink-700 pb-1.5">
            <p className="font-medium text-white">
              {selectedDay} {monthLabel}
            </p>
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="rounded px-1.5 py-0.5 text-ink-400 transition-colors hover:bg-ink-800 hover:text-white"
              aria-label="Tutup detail"
            >
              ✕
            </button>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between gap-3">
              <span className="text-ink-400">In</span>
              <span className="tabular-nums">
                {formatTime(selectedRecord.log_in_time)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-400">Out</span>
              <span className="tabular-nums">
                {formatTime(selectedRecord.log_out_time)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-ink-400">Status</span>
              <span className="capitalize">
                {selectedRecord.status || "—"}
              </span>
            </div>
          </div>

          {selectedRecord.face_recognition && (
            <img
              src={resolveAssetUrl(selectedRecord.face_recognition)}
              alt={`Foto absensi ${selectedDay} ${monthLabel}`}
              className="mt-3 h-32 w-full rounded-lg border border-ink-700 object-cover"
            />
          )}

          {selectedRecord.latitude != null && selectedRecord.longitude != null && (
            <div className="mt-3">
              <p className="mb-1.5 text-ink-400">Lokasi</p>
              <LocationMap
                latitude={selectedRecord.latitude}
                longitude={selectedRecord.longitude}
                height="h-40"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
