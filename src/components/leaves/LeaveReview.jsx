import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import useLeaveStore from "../../store/LeaveStore";
import { errorMessage } from "../../store/TaskStore";
import Badge, { StatusBadge } from "../ui/Badge";
import Button from "../ui/Button";
import { TextareaField } from "../ui/Field";
import Modal from "../ui/Modal";
import Pagination from "../ui/Pagination";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";
import { LEAVE_TYPES, formatDate, formatDays } from "./leaveFormat";

const PAGE_SIZE = 8;

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

const ACTIONS = {
  APPROVED: { label: "Approve", className: "text-emerald-700 hover:bg-emerald-50" },
  REJECTED: { label: "Reject", className: "text-rose-600 hover:bg-rose-50" },
};

const MAX_NAMES = 3;

const shortNames = (names) =>
  names.length > MAX_NAMES
    ? `${names.slice(0, MAX_NAMES - 1).join(", ")} and ${names.length - MAX_NAMES + 1} more`
    : names.join(", ");

const actionsFor = (status, canRevise) => {
  if (status === "PENDING") return ["APPROVED", "REJECTED"];
  if (!canRevise) return [];
  return [status === "APPROVED" ? "REJECTED" : "APPROVED"];
};

/**
 * Leave requests with approve and reject actions.
 * scope "admin" lists everyone and can revise decisions, "team" lists the
 * department of the signed-in head.
 */
export default function LeaveReview({ scope }) {
  const { reviewLeaves, fetchReviewLeaves, clearReviewLeaves, updateLeaveStatus, loading } = useLeaveStore();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [target, setTarget] = useState(null); // { leave, action }
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(
    () =>
      fetchReviewLeaves(scope, page, PAGE_SIZE, status || null).catch((err) =>
        Swal.fire({ icon: "error", title: "Could not load requests", text: errorMessage(err) }),
      ),
    [fetchReviewLeaves, scope, page, status],
  );

  useEffect(() => {
    load();
  }, [load]);

  // The admin and team pages share this list, so do not leave it for the other one.
  useEffect(() => clearReviewLeaves, [clearReviewLeaves]);

  const closeModal = useCallback(() => setTarget(null), []);

  const open = (leave, action) => {
    setNote("");
    setTarget({ leave, action });
  };

  const confirm = async () => {
    setIsSaving(true);
    try {
      await updateLeaveStatus(target.leave.id, target.action, note);
      setTarget(null);
      load();
      Swal.fire({
        icon: "success",
        title: `Request ${target.action.toLowerCase()}`,
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not update request", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const isApproving = target?.action === "APPROVED";

  return (
    <div className="space-y-4">
      <select
        className={selectClass}
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          setPage(1);
        }}
        aria-label="Filter by status"
      >
        <option value="">All statuses</option>
        <option value="PENDING">Pending</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
      </select>

      <TableWrapper className="compact">
        <THead>
          <TH>Employee</TH>
          <TH>Type</TH>
          <TH>Dates</TH>
          <TH>Working days</TH>
          <TH>Reason</TH>
          <TH>Status</TH>
          <TH className="text-right">Actions</TH>
        </THead>
        <TBody>
          {reviewLeaves.items.length > 0 ? (
            reviewLeaves.items.map((leave) => (
              <TR key={leave.id}>
                <TD>
                  <div className="max-w-[8rem] break-words font-medium text-ink-900">{leave.user?.username}</div>
                  <div className="max-w-[8rem] truncate text-xs text-ink-500" title={leave.user?.email}>
                    {leave.user?.email}
                  </div>
                </TD>
                <TD>
                  <Badge tone="neutral">{LEAVE_TYPES[leave.type] || leave.type}</Badge>
                </TD>
                <TD className="whitespace-nowrap">
                  {formatDate(leave.start_date)} – {formatDate(leave.end_date)}
                  {leave.also_off?.length > 0 && (
                    <div
                      className="max-w-[12rem] whitespace-normal text-xs text-ink-500 [overflow-wrap:anywhere]"
                      title={leave.also_off.join(", ")}
                    >
                      Also off: {shortNames(leave.also_off)}
                    </div>
                  )}
                </TD>
                <TD className="tabular-nums">{leave.work_days ?? "—"}</TD>
                <TD className="min-w-[8.5rem] max-w-[12rem]">
                  <span className="line-clamp-2 break-words" title={leave.reason}>
                    {leave.reason}
                  </span>
                </TD>
                <TD>
                  <StatusBadge status={leave.status} />
                </TD>
                <TD>
                  <div className="flex justify-end gap-1">
                    {actionsFor(leave.status, scope === "admin").map((action) => (
                      <button
                        key={action}
                        type="button"
                        onClick={() => open(leave, action)}
                        className={`rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${ACTIONS[action].className}`}
                      >
                        {ACTIONS[action].label}
                      </button>
                    ))}
                    {leave.status !== "PENDING" && scope !== "admin" && (
                      <span className="text-xs text-ink-400">Processed</span>
                    )}
                  </div>
                </TD>
              </TR>
            ))
          ) : (
            <EmptyRow colSpan={7} loading={loading}>
              {status ? "No leave requests match this filter." : "No leave requests yet."}
            </EmptyRow>
          )}
        </TBody>
      </TableWrapper>

      <Pagination
        currentPage={page}
        totalItems={reviewLeaves.total}
        itemsPerPage={PAGE_SIZE}
        onPageChange={setPage}
      />

      <Modal
        isOpen={Boolean(target)}
        onClose={closeModal}
        isBusy={isSaving}
        title={isApproving ? "Approve leave request" : "Reject leave request"}
        description="The employee will be notified of your decision."
      >
        {target && (
          <div className="space-y-4">
            <dl className="space-y-1.5 rounded-lg bg-ink-50 p-3 text-sm">
              {[
                ["Employee", target.leave.user?.username],
                ["Type", LEAVE_TYPES[target.leave.type] || target.leave.type],
                [
                  "Dates",
                  `${formatDate(target.leave.start_date)} – ${formatDate(target.leave.end_date)}`,
                ],
                target.leave.work_days != null && [
                  "Working days",
                  formatDays(target.leave.work_days),
                ],
                target.leave.also_off?.length > 0 && ["Also off", target.leave.also_off.join(", ")],
                ["Reason", target.leave.reason],
              ]
                .filter(Boolean)
                .map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="shrink-0 text-ink-500">{label}</dt>
                    <dd className="min-w-0 break-words text-right text-ink-900">{value}</dd>
                  </div>
                ))}
            </dl>

            {!isApproving && target.leave.status === "APPROVED" && (
              <p className="text-sm text-ink-600">
                This leave was already approved. Rejecting it gives the days back.
              </p>
            )}

            <TextareaField
              id="admin-note"
              label="Note to employee (optional)"
              rows={3}
              placeholder={isApproving ? "Enjoy your time off!" : "Reason for rejection"}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="flex gap-2 pt-1">
              <Button variant="secondary" className="flex-1" onClick={closeModal} disabled={isSaving}>
                Cancel
              </Button>
              <Button
                onClick={confirm}
                loading={isSaving}
                className="flex-1"
                variant={isApproving ? "success" : "danger"}
              >
                {isApproving ? "Approve" : "Reject"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
