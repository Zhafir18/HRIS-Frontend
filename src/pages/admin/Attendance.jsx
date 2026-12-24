import Pagination from "../../components/ui/Pagination";
import Modal from "../../components/ui/Modal";
import { useCallback, useEffect, useState } from "react";
import useAdminStore from "../../store/AdminStore";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import Tabs from "../../components/ui/Tabs";
import AttendanceRecap from "../../components/attendance/AttendanceRecap";
import AttendanceDetail from "../../components/attendance/AttendanceDetail";
import { formatTime, photoSrc } from "../../components/attendance/attendanceFormat";
import Input from "../../components/ui/Input";
import RetryButton from "../../components/ui/RetryButton";
import SearchInput from "../../components/ui/SearchInput";
import { StatusBadge } from "../../components/ui/Badge";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

const formatDay = (value, options) =>
  new Date(value).toLocaleDateString("id-ID", { ...options, timeZone: "Asia/Jakarta" });

const TABS = [
  { id: "logs", label: "Logs" },
  { id: "recap", label: "Monthly recap" },
];

function AttendanceLogs() {
  const { allAttendance, attendanceError, fetchAllAttendance, userOptions, userOptionsError, fetchUserOptions, loading } =
    useAdminStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selected, setSelected] = useState(null);
  const closeDetail = useCallback(() => setSelected(null), []);

  useEffect(() => {
    fetchUserOptions();
  }, [fetchUserOptions]);

  const load = () =>
    fetchAllAttendance({
      page: currentPage,
      limit: itemsPerPage,
      user_id: selectedUserId || undefined,
      date: selectedDate || undefined,
      status: selectedStatus || undefined,
      search: searchTerm || undefined,
    });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, searchTerm, selectedUserId, selectedDate, selectedStatus]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedUserId, selectedDate, selectedStatus]);

  const [resets, setResets] = useState(0);
  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedUserId("");
    setSelectedDate("");
    setSelectedStatus("");
    setCurrentPage(1);
    setResets(resets + 1);
  };

  const hasFilters =
    searchTerm || selectedUserId || selectedDate || selectedStatus;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onClear={() => setSearchTerm("")}
          placeholder="Search employee"
          className="w-full sm:w-56"
        />

        <select
          className={selectClass}
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
          aria-label="Filter by user"
        >
          <option value="">All users</option>
          {userOptions.map((u) => (
            <option key={u.id} value={u.id}>
              {u.username}
            </option>
          ))}
        </select>

        <select
          className={selectClass}
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="Normal">Normal</option>
          <option value="Late">Late</option>
        </select>

        <Input
          key={resets} // a date that does not exist stays in the field otherwise
          type="date"
          className="h-9 w-40"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          aria-label="Filter by date"
        />

        {hasFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-sm font-medium text-ink-500 underline-offset-2 transition-colors hover:text-ink-800 hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {userOptionsError && (
        <p role="alert" className="text-sm text-ink-600">
          Could not load the employees for the filter: {userOptionsError} <RetryButton onClick={fetchUserOptions} />
        </p>
      )}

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
          {allAttendance.items.length > 0 ? (
            allAttendance.items.map((att) => (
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
            <EmptyRow colSpan={6} loading={loading}>
              {attendanceError ? (
                <>
                  Could not load the attendance logs: {attendanceError} <RetryButton onClick={load} />
                </>
              ) : hasFilters ? (
                "No attendance records match these filters."
              ) : (
                "No attendance records yet."
              )}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <Pagination
        currentPage={currentPage}
        totalItems={allAttendance.total}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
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
  const [tab, setTab] = useState("logs");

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
