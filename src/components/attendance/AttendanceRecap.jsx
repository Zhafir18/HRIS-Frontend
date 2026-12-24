import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import downloadFile from "../../api/download";
import { errorMessage } from "../../store/TaskStore";
import useWorkScheduleStore from "../../store/WorkScheduleStore";
import FilterBar from "../filters/FilterBar";
import FilterSelect from "../filters/FilterSelect";
import FilterToggle from "../filters/FilterToggle";
import NoResults from "../filters/NoResults";
import { ID, TEXT, TOGGLE, requiredChoice } from "../filters/filterFields";
import useDepartmentOptions from "../filters/useDepartmentOptions";
import useFilters from "../filters/useFilters";
import { monthLabel } from "../ui/calendarDates";
import Button from "../ui/Button";
import RetryButton from "../ui/RetryButton";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";
import { lateFrom, recentMonths, roundHours } from "./workHours";

const MONTHS_BACK = 24;
const NOT_LOADED = { key: "", recap: null, error: "" };

/**
 * Attendance per employee for one month, with the same figures as the Excel file.
 * An Admin can choose a department; with isTeam it shows the one the user leads.
 */
export default function AttendanceRecap({ isTeam = false }) {
  const departments = useDepartmentOptions(!isTeam);
  const { current, fetchSchedule } = useWorkScheduleStore();
  const [months] = useState(() => recentMonths(MONTHS_BACK).map((value) => ({ value, label: monthLabel(value) })));
  const filters = useFilters({
    month: requiredChoice(months, months[0].value),
    search: TEXT,
    remarks: TOGGLE,
    ...(!isTeam && { department_id: ID }),
  });
  const { values, set } = filters;
  const { month, department_id } = values;
  const [result, setResult] = useState(NOT_LOADED);
  const [version, setVersion] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  const params = isTeam ? { month, scope: "team" } : { month, department_id: department_id || undefined };
  const key = JSON.stringify(params);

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
  }, [key, version]);

  const retry = () => {
    setResult(NOT_LOADED);
    setVersion(version + 1);
  };

  const isLoading = result.key !== key;
  const recap = isLoading ? null : result.recap;
  const allRows = recap?.rows ?? [];
  const wanted = values.search.toLowerCase();
  const rows = allRows.filter(
    ({ user, absent, late }) =>
      user.username.toLowerCase().includes(wanted) && (!values.remarks || absent > 0 || late > 0),
  );
  const isPartial = Boolean(values.search || values.remarks);

  const download = async () => {
    setIsDownloading(true);
    try {
      await downloadFile("/attendance/recap/export", `attendance-${month}.xlsx`, params);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not download the file", text: err.message });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <FilterBar
        filters={filters}
        list={{ isLoading, error: result.error, total: rows.length }}
        unit={["employee", "employees"]}
        searchLabel="Search name"
        leading={
          <FilterSelect label="Month" options={months} value={month} onChange={(value) => set({ month: value })} />
        }
        trailing={
          <Button onClick={download} loading={isDownloading} disabled={allRows.length === 0}>
            Download Excel
          </Button>
        }
      >
        {!isTeam && (
          <FilterSelect
            label="Department"
            allLabel="All departments"
            options={departments}
            value={values.department_id}
            onChange={(department_id) => set({ department_id })}
          />
        )}
        <FilterToggle value={values.remarks} onChange={(remarks) => set({ remarks })}>
          Only with absences or late
        </FilterToggle>
      </FilterBar>

      {isPartial && (
        <p className="text-xs text-ink-500">
          The Excel file has everyone{department_id ? " in this department" : ""}, not only the employees shown here.
        </p>
      )}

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
                <TD className="tabular-nums">{roundHours(row.overtime_hours ?? 0)}</TD>
              </TR>
            ))
          ) : (
            <EmptyRow colSpan={9} loading={isLoading}>
              {result.error ? (
                <>
                  Could not load the recap: {result.error} <RetryButton onClick={retry} />
                </>
              ) : (
                <NoResults filters={filters}>No employees in this month.</NoResults>
              )}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <p className="text-xs text-ink-500">
        Present includes late days.{" "}
        {current && `Late now means checking in at ${lateFrom(current)} WIB or later; `}
        {current ? "each" : "Each"} day is compared with the work hours of that day. Today counts once there is a
        check-in. Overtime counts approved hours. The file also has every day per employee.
      </p>
    </div>
  );
}
