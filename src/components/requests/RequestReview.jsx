import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import useUserStore from "../../store/UserStore";
import ReviewFilters from "../filters/ReviewFilters";
import useTab from "../filters/useTab";
import Button from "../ui/Button";
import { TextareaField } from "../ui/Field";
import Modal from "../ui/Modal";
import Tabs from "../ui/Tabs";
import RequestList from "./RequestList";
import { REQUEST_KINDS, REQUEST_TABS } from "./requestKinds";
import useRequestList from "./useRequestList";

const APPROVE = {
  status: "APPROVED",
  label: "Approve",
  done: "Request approved",
  variant: "success",
  className: "text-emerald-700 hover:bg-emerald-50",
};
const REJECT = {
  status: "REJECTED",
  label: "Reject",
  done: "Request rejected",
  variant: "danger",
  className: "text-rose-600 hover:bg-rose-50",
};
const WITHDRAW = { ...REJECT, label: "Withdraw approval", done: "Approval withdrawn" };

const actionsFor = (row, kind, scope) => {
  if (row.status === "PENDING") return [APPROVE, REJECT];
  return row.status === "APPROVED" && kind.canWithdraw && scope === "admin" ? [WITHDRAW] : [];
};

function ReviewList({ kind, scope }) {
  const { list, filters } = useRequestList(kind.path, scope);
  const userId = useUserStore((state) => state.user?.id);
  const [target, setTarget] = useState(null); // { row, action }
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const closeModal = useCallback(() => setTarget(null), []);

  const open = (row, action) => {
    setNote("");
    setTarget({ row, action });
  };

  const confirm = async () => {
    setIsSaving(true);
    try {
      await api.put(`${kind.path}/${target.row.id}/status`, {
        status: target.action.status,
        review_notes: note.trim() || undefined,
      });
      setTarget(null);
      list.reload();
      Swal.fire({
        icon: "success",
        title: target.action.done,
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      // Decided or cancelled by someone else meanwhile: show what it is now.
      if ([404, 409].includes(err.response?.status)) {
        setTarget(null);
        list.reload();
      }
      Swal.fire({ icon: "error", title: "Could not update request", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const renderActions = (row) => {
    const actions = actionsFor(row, kind, scope);
    if (actions.length === 0) return <span className="text-xs text-ink-400">Processed</span>;
    // Heads cannot decide on their own requests.
    if (scope === "team" && row.user?.id === userId) {
      return <span className="text-xs text-ink-500">Your request</span>;
    }
    return actions.map((action) => (
      <button
        key={action.label}
        type="button"
        onClick={() => open(row, action)}
        aria-label={`${action.label}: ${row.user?.username}, ${kind.details(row)[0]}`}
        className={`whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${action.className}`}
      >
        {action.label}
      </button>
    ));
  };

  return (
    <>
      <RequestList
        kind={kind}
        list={list}
        filters={filters}
        filterBar={<ReviewFilters filters={filters} list={list} />}
        showEmployee
        renderActions={renderActions}
      />

      <Modal
        isOpen={Boolean(target)}
        onClose={closeModal}
        isBusy={isSaving}
        title={target?.action === WITHDRAW ? "Withdraw approval" : `${target?.action.label} ${kind.name} request`}
        description="The employee will be notified of your decision."
      >
        {target && (
          <div className="space-y-4">
            <dl className="space-y-1.5 rounded-lg bg-ink-50 p-3 text-sm">
              {[
                ["Employee", target.row.user?.username],
                ...kind.details(target.row).map((text, i) => [kind.columns[i], text]),
                ["Reason", target.row.reason],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-ink-500">{label}</dt>
                  <dd className="min-w-0 break-words text-right text-ink-900">{value}</dd>
                </div>
              ))}
            </dl>

            {target.action === WITHDRAW && (
              <p className="text-sm text-ink-600">The request becomes rejected and its hours no longer count.</p>
            )}

            <TextareaField
              id="review-note"
              label="Note to employee (optional)"
              rows={3}
              maxLength={500}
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
                variant={target.action.variant}
              >
                {target.action.label}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

/**
 * Correction and overtime requests with approve and reject.
 * scope "admin" lists everyone, "team" the department of the signed-in head.
 */
export default function RequestReview({ scope }) {
  const [tab, setTab] = useTab(REQUEST_TABS);

  return (
    <>
      <Tabs tabs={REQUEST_TABS} active={tab} onChange={setTab} label="Request types" />
      <ReviewList key={tab} kind={REQUEST_KINDS[tab]} scope={scope} />
    </>
  );
}
