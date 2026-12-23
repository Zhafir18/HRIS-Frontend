import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import useAdminStore from "../../store/AdminStore";
import { errorMessage } from "../../store/TaskStore";
import { wibDate } from "../attendance/workHours";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import Skeleton from "../ui/Skeleton";
import { LEAVE_TYPES } from "./leaveFormat";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS_AROUND = 12;
const MAX_PER_DAY = 3;

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

// Calendar dates have no time zone, so all of this counts in UTC.
const shiftMonth = (month, by) => {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
};

const daysOf = (month) => {
  const [year, number] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
};

const format = (date, options) => new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
const monthLabel = (month) => format(`${month}-01`, { month: "long", year: "numeric" });
const dayLabel = (date) => format(date, { weekday: "long", day: "numeric", month: "long" });
const weekdayIndex = (date) => (new Date(date).getUTCDay() + 6) % 7; // Monday = 0

function LeaveRow({ leave }) {
  return (
    <li className="flex items-center justify-between gap-3 text-sm">
      <span className="min-w-0 break-words">
        <span className="font-medium text-ink-900">{leave.user.username}</span>
        <span className="text-ink-500">, {LEAVE_TYPES[leave.type] || leave.type}</span>
      </span>
      {leave.status === "PENDING" ? <Badge tone="warning">Pending</Badge> : <Badge tone="success">Approved</Badge>}
    </li>
  );
}

function DayCell({ day, isToday, onOpen }) {
  const { date, holiday, leaves } = day;
  const isDayOff = holiday || weekdayIndex(date) > 4;
  // A line for "more" takes the place of a name.
  const shown = leaves.length > MAX_PER_DAY ? leaves.slice(0, MAX_PER_DAY - 1) : leaves;

  return (
    <td className={`h-28 border border-ink-100 p-1.5 align-top ${isDayOff ? "bg-ink-50" : ""}`}>
      <p
        aria-current={isToday ? "date" : undefined}
        className={`text-xs tabular-nums ${isToday ? "font-semibold text-brand-700" : "text-ink-500"}`}
      >
        {Number(date.slice(8))}
        {isToday && " Today"}
      </p>
      {holiday && <p className="line-clamp-2 break-words text-[11px] leading-snug text-rose-600">{holiday}</p>}
      <ul className="mt-1 space-y-1">
        {shown.map((leave) => (
          <li
            key={leave.id}
            title={`${leave.user.username}, ${LEAVE_TYPES[leave.type] || leave.type}, ${leave.status.toLowerCase()}`}
            className={`rounded px-1.5 py-0.5 text-[11px] leading-snug ${
              leave.status === "PENDING" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"
            }`}
          >
            <span className="block truncate font-medium">{leave.user.username}</span>
            {leave.status === "PENDING" && <span className="block">Pending</span>}
          </li>
        ))}
      </ul>
      {leaves.length > 0 && (
        <button
          type="button"
          onClick={() => onOpen(date)}
          aria-label={`Show who is on leave on ${dayLabel(date)}`}
          className="mt-1 rounded px-1 text-[11px] font-medium text-brand-600 hover:underline"
        >
          {leaves.length > shown.length ? `+${leaves.length - shown.length} more` : "Details"}
        </button>
      )}
    </td>
  );
}

function MonthGrid({ days, today, onOpen }) {
  const cells = [...Array(weekdayIndex(days[0].date)).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  return (
    <div className="surface hidden overflow-hidden md:block">
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {WEEKDAYS.map((weekday) => (
              <th key={weekday} className="px-1.5 py-2 text-left text-[11px] font-semibold uppercase text-ink-500">
                {weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((day, j) =>
                day ? (
                  <DayCell key={day.date} day={day} isToday={day.date === today} onOpen={onOpen} />
                ) : (
                  <td key={j} className="border border-ink-100 bg-ink-50/50" />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DayList({ days, today }) {
  const busy = days.filter(({ holiday, leaves }) => holiday || leaves.length > 0);
  return (
    <div className="surface divide-y divide-ink-100 md:hidden">
      {busy.length === 0 && (
        <p className="px-5 py-10 text-center text-sm text-ink-500">Nobody is on leave in this month.</p>
      )}
      {busy.map(({ date, holiday, leaves }) => (
        <section key={date} className="space-y-2 px-4 py-3">
          <h3 className="text-sm font-semibold text-ink-900">
            {dayLabel(date)}
            {date === today && <span className="font-medium text-brand-700"> (today)</span>}
          </h3>
          {holiday && <p className="break-words text-sm text-rose-600">Holiday: {holiday}</p>}
          {leaves.length > 0 && (
            <ul className="space-y-1.5">
              {leaves.map((leave) => (
                <LeaveRow key={leave.id} leave={leave} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

/** Who is on leave in a month: a grid, or a list of days on a phone. */
export default function LeaveCalendar({ scope }) {
  const isTeam = scope === "team";
  const { departments, fetchDepartments } = useAdminStore();
  const today = wibDate();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [departmentId, setDepartmentId] = useState("");
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState({ key: "", data: null, error: "" });
  const [openDate, setOpenDate] = useState(null);
  const closeDay = useCallback(() => setOpenDate(null), []);

  const months = Array.from({ length: MONTHS_AROUND * 2 + 1 }, (_, i) =>
    shiftMonth(today.slice(0, 7), i - MONTHS_AROUND),
  );
  const key = JSON.stringify(isTeam ? { month, scope } : { month, department_id: departmentId || undefined });

  useEffect(() => {
    if (!isTeam) fetchDepartments().catch(() => {}); // everyone can still be shown
  }, [isTeam, fetchDepartments]);

  useEffect(() => {
    let isCurrent = true;
    api
      .get("/leave-requests/calendar", { params: JSON.parse(key) })
      .then((res) => isCurrent && setResult({ key, data: res.data.data, error: "" }))
      .catch((err) => isCurrent && setResult({ key, data: null, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [key, version]);

  const { data, error } = result.key === key ? result : { data: null, error: "" };
  const days = daysOf(month).map((date) => ({
    date,
    holiday: data?.holidays.find((holiday) => holiday.date === date)?.name,
    leaves: data?.leaves.filter(({ start_date, end_date }) => start_date <= date && date <= end_date) ?? [],
  }));
  const position = months.indexOf(month);
  const openDay = days.find(({ date }) => date === openDate);

  const arrow = (by, label, path) => (
    <button
      type="button"
      onClick={() => setMonth(months[position + by])}
      disabled={!months[position + by]}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-lg border border-ink-200 bg-surface text-ink-600 transition-colors hover:bg-ink-50 disabled:opacity-40"
    >
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
      </svg>
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {arrow(-1, "Previous month", "M15 19l-7-7 7-7")}
        <select className={selectClass} value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Month">
          {months.map((value) => (
            <option key={value} value={value}>
              {monthLabel(value)}
            </option>
          ))}
        </select>
        {arrow(1, "Next month", "M9 5l7 7-7 7")}
        {!isTeam && (
          <select
            className={`${selectClass} max-w-full`}
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            aria-label="Department"
          >
            <option value="">All departments</option>
            {departments.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <p role="alert" className="surface px-5 py-10 text-center text-sm text-ink-500">
          Could not load the calendar: {error}{" "}
          <button
            type="button"
            onClick={() => setVersion((value) => value + 1)}
            className="font-medium text-brand-600 hover:underline"
          >
            Try again
          </button>
        </p>
      )}
      {!error && !data && (
        <div role="status">
          <span className="sr-only">Loading</span>
          <Skeleton className="h-96 w-full" />
        </div>
      )}
      {data && (
        <>
          <MonthGrid days={days} today={today} onOpen={setOpenDate} />
          <DayList days={days} today={today} />
          <p className="text-xs text-ink-500">
            {data.leaves.length === 0 && <span className="hidden md:inline">Nobody is on leave in this month. </span>}
            Requests that still need a decision are marked Pending.
          </p>
        </>
      )}

      <Modal
        isOpen={Boolean(openDay)}
        onClose={closeDay}
        title={openDay ? dayLabel(openDay.date) : ""}
        description={openDay?.holiday && `Holiday: ${openDay.holiday}`}
      >
        <ul className="space-y-2">
          {openDay?.leaves.map((leave) => (
            <LeaveRow key={leave.id} leave={leave} />
          ))}
        </ul>
      </Modal>
    </div>
  );
}
