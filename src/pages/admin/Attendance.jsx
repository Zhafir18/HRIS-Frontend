import Pagination from "../../components/ui/Pagination";
import Modal from "../../components/ui/Modal";
import { useCallback, useState } from "react";
import usePagedList from "../../api/usePagedList";
import DateRangeFilter from "../../components/filters/DateRangeFilter";
import FilterBar from "../../components/filters/FilterBar";
import FilterSelect from "../../components/filters/FilterSelect";
import NoResults from "../../components/filters/NoResults";
import { DATE, ID, TEXT, choice } from "../../components/filters/filterFields";
import useDepartmentOptions from "../../components/filters/useDepartmentOptions";
import useFilters from "../../components/filters/useFilters";
import useTab from "../../components/filters/useTab";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import Tabs from "../../components/ui/Tabs";
import AttendanceRecap from "../../components/attendance/AttendanceRecap";
import AttendanceDetail from "../../components/attendance/AttendanceDetail";
import { formatTime, photoSrc } from "../../components/attendance/attendanceFormat";
import RetryButton from "../../components/ui/RetryButton";
import { StatusBadge } from "../../components/ui/Badge";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

const formatDay = (value, options) =>
  new Date(value).toLocaleDateString("id-ID", { ...options, timeZone: "Asia/Jakarta" });

const TABS = [
  { id: "logs", label: "Logs" },
  { id: "recap", label: "Monthly recap" },
];

const PAGE_SIZE = 10;

const STATUSES = [
  { value: "Normal", label: "Normal" },
  { value: "Late", label: "Late" },
];
const WORK_MODES = [
  { value: "WFO", label: "WFO" },
  { value: "WFH", label: "WFH" },
];
const FILTERS = {
  search: TEXT,
  department_id: ID,
  from: DATE,
  to: DATE,
  status: choice(STATUSES),
  work_mode: choice(WORK_MODES),
};

function AttendanceLogs() {
  const filters = useFilters(FILTERS);
  const { values, set } = filters;
  const { from, to, ...params } = filters.params;
  const list = usePagedList("/attendance/all", PAGE_SIZE, { ...params, startDate: from, endDate: to }, filters.paging);
  const departments = useDepartmentOptions();
  const [selected, setSelected] = useState(null);
  const closeDetail = useCallback(() => setSelected(null), []);

  return (
    <div className="space-y-6">
      <FilterBar filters={filters} list={list} unit={["record", "records"]} searchLabel="Search name or email">
        <FilterSelect
          label="Department"
          allLabel="All departments"
          options={departments}
          value={values.department_id}
          onChange={(department_id) => set({ department_id })}
        />
        <DateRangeFilter from={values.from} to={values.to} onChange={set} />
        <FilterSelect
          label="Status"
          allLabel="All statuses"
          options={STATUSES}
          value={values.status}
          onChange={(status) => set({ status })}
        />
        <FilterSelect
          label="Work mode"
          allLabel="WFO and WFH"
          options={WORK_MODES}
          value={values.work_mode}
          onChange={(work_mode) => set({ work_mode })}
        />
      </FilterBar>

      <TableWrapper>
        <THead>
          <TH>Employee</TH>
          <TH>Date</TH>
          <TH>Check in (WIB)</TH>
          <TH>Check out (WIB)</TH>
          <TH>Status</TH>
          <TH className="text-right">Details</TH>
        </THead>
        <TBody>
          {list.items.length > 0 ? (
            list.items.map((att) => (
              <TR key={att.id}>
                <TD>
                  <div className="font-medium text-ink-900">
                    {att.user?.username}
                  </div>
                  <div className="text-xs text-ink-500">
                    {att.user?.email}
                  </div>
                </TD>
                <TD className="whitespace-nowrap">
                  {formatDay(att.log_in_time)}
                </TD>
                <TD className="tabular-nums">
                  {formatTime(att.log_in_time)}
                </TD>
                <TD className="tabular-nums">
                  {formatTime(att.log_out_time)}
                </TD>
                <TD>
                  <StatusBadge status={att.status} />
                </TD>
                <TD>
                  <div className="flex items-center justify-end gap-2">
                    {att.face_recognition && (
                      <img
                        src={photoSrc(att.face_recognition)}
                        alt=""
                        className="h-8 w-8 rounded-full object-cover ring-1 ring-ink-200"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setSelected(att)}
                      aria-label={`View attendance of ${att.user?.username || "employee"}`}
                      className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                    >
                      View
                    </button>
                  </div>
                </TD>
              </TR>
            ))
          ) : (
            <EmptyRow colSpan={6} loading={list.isLoading}>
              {list.error ? (
                <>
                  Could not load the attendance logs: {list.error} <RetryButton onClick={list.reload} />
                </>
              ) : (
                <NoResults filters={filters}>No attendance records yet.</NoResults>
              )}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <Pagination
        currentPage={list.page}
        totalItems={list.total}
        itemsPerPage={PAGE_SIZE}
        onPageChange={list.setPage}
      />

      <Modal
        isOpen={Boolean(selected)}
        onClose={closeDetail}
        title={selected?.user?.username ? `Attendance of ${selected.user.username}` : "Attendance"}
        description={selected ? formatDay(selected.log_in_time, { dateStyle: "full" }) : ""}
        maxWidth="max-w-3xl"
      >
        {selected && <AttendanceDetail record={selected} />}
      </Modal>
    </div>
  );
}

export default function Attendance() {
  const [tab, setTab] = useTab(TABS);

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Attendance logs"
          description="Every check-in and check-out, with photos, and a recap per month."
        />
        <Tabs tabs={TABS} active={tab} onChange={setTab} label="Attendance views" />
        {tab === "logs" ? <AttendanceLogs /> : <AttendanceRecap />}
      </div>
    </Wrapper>
  );
}
