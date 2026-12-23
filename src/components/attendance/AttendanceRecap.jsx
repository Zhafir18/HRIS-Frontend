import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import useAdminStore from "../../store/AdminStore";
import { errorMessage } from "../../store/TaskStore";
import useWorkScheduleStore from "../../store/WorkScheduleStore";
import Button from "../ui/Button";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";
import { lateFrom } from "./workHours";

const MONTHS_BACK = 24;

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

const monthLabel = (month) =>
  new Date(`${month}-01T00:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });

const recentMonths = () => {
  const now = new Date();
  return Array.from({ length: MONTHS_BACK }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  });
};

const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/**
 * Attendance per employee for one month, with the same figures as the Excel file.
 * An Admin can choose a department; with isTeam it shows the one the user leads.
 */
export default function AttendanceRecap({ isTeam = false }) {
  const { departments, fetchDepartments } = useAdminStore();
  const { current, fetchSchedule } = useWorkScheduleStore();
  const [months] = useState(recentMonths);
  const [month, setMonth] = useState(months[0]);
  const [chosenId, setChosenId] = useState("");
  const [result, setResult] = useState({ key: "", recap: null, error: "" });
  const [isDownloading, setIsDownloading] = useState(false);

  const params = isTeam ? { month, scope: "team" } : { month, department_id: chosenId || undefined };
  const key = JSON.stringify(params);

  useEffect(() => {
    if (!isTeam) fetchDepartments().catch(() => {});
  }, [isTeam, fetchDepartments]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  useEffect(() => {
    let isCurrent = true;
    api
      .get("/attendance/recap", { params: JSON.parse(key) })
      .then((res) => isCurrent && setResult({ key, recap: res.data.data, error: "" }))
      .catch((err) => isCurrent && setResult({ key, recap: null, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [key]);

  const isLoading = result.key !== key;
  const recap = isLoading ? null : result.recap;
  const rows = recap?.rows ?? [];

  const download = async () => {
    setIsDownloading(true);
    try {
      const res = await api.get("/attendance/recap/export", {
        params,
        responseType: "blob",
      });
      saveFile(res.data, `attendance-${month}.xlsx`);
    } catch {
      Swal.fire({
        icon: "error",
        title: "Could not download the file",
        text: "Please check your connection and try again.",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          className={selectClass}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          aria-label="Month"
        >
          {months.map((value) => (
            <option key={value} value={value}>
              {monthLabel(value)}
            </option>
          ))}
        </select>
        {!isTeam && (
          <select
            className={selectClass}
            value={chosenId}
            onChange={(e) => setChosenId(e.target.value)}
            aria-label="Department"
          >
            <option value="">All departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        )}
        <Button onClick={download} loading={isDownloading} disabled={rows.length === 0} className="sm:ml-auto">
          Download Excel
        </Button>
      </div>

      {recap && !recap.has_holidays && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          No holidays are listed for {monthLabel(month)}. If there were any,{" "}
          {isTeam ? "ask an Admin to add them" : "add them on the Holidays page"}, or they count as absent.
        </p>
      )}

      <TableWrapper>
        <THead>
          <TH>Employee</TH>
          <TH>Working days</TH>
          <TH>Present</TH>
          <TH>Late</TH>
          <TH>Leave</TH>
          <TH>Absent</TH>
          <TH>No check-out</TH>
          <TH>Hours</TH>
          <TH>Overtime hours</TH>
        </THead>
        <TBody>
          {rows.length > 0 ? (
            rows.map(({ user, ...row }) => (
              <TR key={user.id}>
                <TD>
                  <div className="font-medium text-ink-900">{user.username}</div>
                  <div className="text-xs text-ink-500">{user.department || "No department"}</div>
                </TD>
                <TD className="tabular-nums">{row.work_days}</TD>
                <TD className="tabular-nums">{row.present}</TD>
                <TD className="tabular-nums">{row.late}</TD>
                <TD className="tabular-nums">{row.leave_total}</TD>
                <TD>
                  <span className={`tabular-nums ${row.absent > 0 ? "font-medium text-rose-600" : ""}`}>
                    {row.absent}
                  </span>
                </TD>
                <TD className="tabular-nums">{row.no_check_out}</TD>
                <TD className="tabular-nums">{row.hours.toFixed(1)}</TD>
                <TD className="tabular-nums">{Number(row.overtime_hours ?? 0).toFixed(1)}</TD>
              </TR>
            ))
          ) : (
            <EmptyRow colSpan={9} loading={isLoading}>
              {result.error ? `Could not load the recap: ${result.error}` : "No employees in this month."}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <p className="text-xs text-ink-500">
        Present includes late days.{" "}
        {current && `Late now means checking in at ${lateFrom(current)} or later; `}
        {current ? "each" : "Each"} day is compared with the work hours of that day. Today counts once there is a
        check-in. Overtime counts approved hours. The file also has every day per employee.
      </p>
    </div>
  );
}
