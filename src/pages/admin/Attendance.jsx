import Pagination from "../../components/ui/Pagination";
import Modal from "../../components/ui/Modal";
import { useEffect, useState } from "react";
import useAdminStore from "../../store/AdminStore";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import SearchInput from "../../components/ui/SearchInput";
import { StatusBadge } from "../../components/ui/Badge";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";
import { resolveAssetUrl } from "../../api/config";
import LocationMap from "../../components/dashboard/LocationMap";

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-white px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

export default function Attendance() {
  const { allAttendance, fetchAllAttendance, users, fetchUsers, loading } =
    useAdminStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: itemsPerPage,
      user_id: selectedUserId || undefined,
      date: selectedDate || undefined,
      status: selectedStatus || undefined,
      search: searchTerm || undefined,
    };
    fetchAllAttendance(params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, searchTerm, selectedUserId, selectedDate, selectedStatus]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedUserId, selectedDate, selectedStatus]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedUserId("");
    setSelectedDate("");
    setSelectedStatus("");
    setCurrentPage(1);
  };

  const formatImageSrc = (src) => {
    if (!src) return "";

    if (src.startsWith("data:image")) return src;

    if (src.startsWith("http") || src.startsWith("//")) return src;

    // Backend serves photos outside the /api prefix, so use the backend origin.
    if (src.startsWith("/")) return resolveAssetUrl(src);

    return `data:image/jpeg;base64,${src}`;
  };

  const handleViewPhoto = (att) => {
    setSelectedPhoto(formatImageSrc(att.face_recognition));
    setSelectedLocation(
      att.latitude != null && att.longitude != null
        ? { latitude: att.latitude, longitude: att.longitude }
        : null,
    );
    setIsPhotoModalOpen(true);
  };

  const hasFilters =
    searchTerm || selectedUserId || selectedDate || selectedStatus;

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Attendance logs"
          description="Every check-in and check-out, with photos."
        />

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
            {users.items.map((u) => (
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

          <input
            type="date"
            className={selectClass}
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

        <TableWrapper>
          <THead>
            <TH>Employee</TH>
            <TH>Date</TH>
            <TH>Check in</TH>
            <TH>Check out</TH>
            <TH>Status</TH>
            <TH>Lokasi</TH>
            <TH className="text-right">Photo</TH>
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
                    {new Date(att.log_in_time).toLocaleDateString("id-ID")}
                  </TD>
                  <TD className="tabular-nums">
                    {new Date(att.log_in_time).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TD>
                  <TD className="tabular-nums">
                    {att.log_out_time
                      ? new Date(att.log_out_time).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
                  </TD>
                  <TD>
                    <StatusBadge status={att.status} />
                  </TD>
                  <TD className="max-w-[14rem]">
                    {att.latitude != null && att.longitude != null ? (
                      <LocationMap
                        latitude={att.latitude}
                        longitude={att.longitude}
                        height="h-20"
                        className="space-y-1"
                      />
                    ) : (
                      <span className="text-xs text-ink-400">—</span>
                    )}
                  </TD>
                  <TD>
                    <div className="flex justify-end">
                      {att.face_recognition ? (
                        <button
                          type="button"
                          onClick={() => handleViewPhoto(att)}
                          className="h-8 w-8 overflow-hidden rounded-full ring-1 ring-ink-200 transition-shadow hover:ring-2 hover:ring-brand-400"
                          aria-label="View attendance photo"
                        >
                          <img
                            src={formatImageSrc(att.face_recognition)}
                            alt={`Check-in photo of ${att.user?.username || "employee"}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ) : (
                        <span className="text-xs text-ink-400">None</span>
                      )}
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={7}>
                {loading
                  ? "Loading logs…"
                  : "No attendance records match these filters."}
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
          isOpen={isPhotoModalOpen}
          onClose={() => setIsPhotoModalOpen(false)}
          title="Attendance details"
          description="Foto dan lokasi untuk record absensi ini."
          maxWidth="max-w-lg"
        >
          {selectedPhoto && (
            <img
              src={selectedPhoto}
              alt="Attendance evidence"
              className="w-full rounded-lg border border-ink-200"
            />
          )}

          {selectedLocation && (
            <LocationMap
              latitude={selectedLocation.latitude}
              longitude={selectedLocation.longitude}
            />
          )}

          {!selectedPhoto && !selectedLocation && (
            <p className="text-sm text-ink-500">
              Record ini tidak memiliki foto atau lokasi.
            </p>
          )}
        </Modal>
      </div>
    </Wrapper>
  );
}
