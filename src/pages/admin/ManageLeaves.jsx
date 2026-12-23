import { useEffect, useState } from "react";
import useLeaveStore from "../../store/LeaveStore";
import Wrapper from "../../components/layouts/Wrapper";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/ui/Pagination";
import Swal from "sweetalert2";
import PageHeader from "../../components/ui/PageHeader";
import Badge, { StatusBadge } from "../../components/ui/Badge";
import { TextareaField } from "../../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

const LEAVE_TYPES = {
  ANNUAL: "Annual leave",
  SICK: "Sick leave",
  UNPAID: "Unpaid leave",
  OTHER: "Other",
};

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

export default function ManageLeaves() {
  const { adminLeaves, fetchAdminLeaves, updateLeaveStatus, loading } =
    useLeaveStore();
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStatus, setSelectedStatus] = useState("");
  const itemsPerPage = 8;
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [targetLeave, setTargetLeave] = useState(null);
  const [actionType, setActionType] = useState("");
  const [adminNote, setAdminNote] = useState("");

  useEffect(() => {
    fetchAdminLeaves(currentPage, itemsPerPage, selectedStatus || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, selectedStatus]);

  const handleAction = (leave, type) => {
    setTargetLeave(leave);
    setActionType(type);
    setAdminNote("");
    setIsNoteModalOpen(true);
  };

  const confirmAction = async () => {
    try {
      await updateLeaveStatus(targetLeave.id, actionType, adminNote);
      setIsNoteModalOpen(false);
      fetchAdminLeaves(currentPage, itemsPerPage, selectedStatus || null);
      Swal.fire({
        icon: "success",
        title: `Request ${actionType.toLowerCase()}`,
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not update request",
        text: err.response?.data?.message || "Please try again.",
      });
    }
  };

  const formatDate = (value) =>
    new Date(value).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Leave requests"
          description="Review and respond to time-off requests."
        >
          <select
            className={selectClass}
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </PageHeader>

        <TableWrapper>
          <THead>
            <TH>Employee</TH>
            <TH>Type</TH>
            <TH>Dates</TH>
            <TH>Reason</TH>
            <TH>Status</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {adminLeaves.items.length > 0 ? (
              adminLeaves.items.map((leave) => (
                <TR key={leave.id}>
                  <TD>
                    <div className="font-medium text-ink-900">
                      {leave.user?.username}
                    </div>
                    <div className="text-xs text-ink-500">{leave.user?.email}</div>
                  </TD>
                  <TD>
                    <Badge tone="neutral">
                      {LEAVE_TYPES[leave.type] || leave.type}
                    </Badge>
                  </TD>
                  <TD className="whitespace-nowrap">
                    {formatDate(leave.start_date)} – {formatDate(leave.end_date)}
                  </TD>
                  <TD className="max-w-[14rem] truncate" title={leave.reason}>
                    {leave.reason}
                  </TD>
                  <TD>
                    <StatusBadge status={leave.status} />
                  </TD>
                  <TD>
                    {leave.status === "PENDING" ? (
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleAction(leave, "APPROVED")}
                          className="rounded-md px-2.5 py-1 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(leave, "REJECTED")}
                          className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-end">
                        <span className="text-xs text-ink-400">Processed</span>
                      </div>
                    )}
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={6}>
                {loading ? "Loading…" : "No leave requests match this filter."}
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Pagination
          currentPage={currentPage}
          totalItems={adminLeaves.total}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />

        <Modal
          isOpen={isNoteModalOpen}
          onClose={() => setIsNoteModalOpen(false)}
          title={
            actionType === "APPROVED"
              ? "Approve leave request"
              : "Reject leave request"
          }
          description="The employee will be notified of your decision."
        >
          <div className="space-y-4">
            <dl className="space-y-1.5 rounded-lg bg-ink-50 p-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">Employee</dt>
                <dd className="font-medium text-ink-900">
                  {targetLeave?.user?.username}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">Dates</dt>
                <dd className="text-ink-900">
                  {targetLeave &&
                    `${formatDate(targetLeave.start_date)} – ${formatDate(
                      targetLeave.end_date,
                    )}`}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-500">Reason</dt>
                <dd className="text-right text-ink-900">{targetLeave?.reason}</dd>
              </div>
            </dl>

            <TextareaField
              id="admin-note"
              label="Note to employee (optional)"
              rows={3}
              placeholder={
                actionType === "APPROVED"
                  ? "Enjoy your time off!"
                  : "Reason for rejection"
              }
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
            />

            <div className="flex gap-2 pt-1">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setIsNoteModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmAction}
                loading={loading}
                className="flex-1"
                variant={actionType === "APPROVED" ? "success" : "danger"}
              >
                {actionType === "APPROVED" ? "Approve" : "Reject"}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </Wrapper>
  );
}
