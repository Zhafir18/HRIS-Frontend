import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import useUserStore from "../../store/UserStore";
import Button from "../ui/Button";
import { TextareaField } from "../ui/Field";
import Modal from "../ui/Modal";
import Tabs from "../ui/Tabs";
import RequestList from "./RequestList";
import { REQUEST_KINDS, REQUEST_TABS } from "./requestKinds";
import useRequestList from "./useRequestList";

const ACTIONS = [
  { status: "APPROVED", label: "Approve", className: "text-emerald-700 hover:bg-emerald-50" },
  { status: "REJECTED", label: "Reject", className: "text-rose-600 hover:bg-rose-50" },
];

function ReviewList({ kind, scope }) {
  const list = useRequestList(kind.path, scope);
  const userId = useUserStore((state) => state.user?.id);
  const [target, setTarget] = useState(null); // { row, status }
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const closeModal = useCallback(() => setTarget(null), []);

  const open = (row, status) => {
    setNote("");
    setTarget({ row, status });
  };

  const confirm = async () => {
    setIsSaving(true);
    try {
      await api.put(`${kind.path}/${target.row.id}/status`, {
        status: target.status,
        review_notes: note.trim() || undefined,
      });
      setTarget(null);
      list.reload();
      Swal.fire({
        icon: "success",
        title: `Request ${target.status.toLowerCase()}`,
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
    if (row.status !== "PENDING") return <span className="text-xs text-ink-400">Processed</span>;
    // Heads cannot decide on their own requests.
    if (scope === "team" && row.user?.id === userId) {
      return <span className="text-xs text-ink-500">Your request</span>;
    }
    return ACTIONS.map(({ status, label, className }) => (
      <button
        key={status}
        type="button"
        onClick={() => open(row, status)}
        className={`rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${className}`}
      >
        {label}
      </button>
    ));
  };

  const isApproving = target?.status === "APPROVED";
  const verb = isApproving ? "Approve" : "Reject";

  return (
    <>
      <RequestList kind={kind} list={list} showEmployee renderActions={renderActions} />

      <Modal
        isOpen={Boolean(target)}
        onClose={closeModal}
        title={`${verb} ${kind.name} request`}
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

            <TextareaField
              id="review-note"
              label="Note to employee (optional)"
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="flex gap-2 pt-1">
              <Button variant="secondary" className="flex-1" onClick={closeModal}>
                Cancel
              </Button>
              <Button
                onClick={confirm}
                loading={isSaving}
                className="flex-1"
                variant={isApproving ? "success" : "danger"}
              >
                {verb}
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
  const [tab, setTab] = useState("corrections");

  return (
    <>
      <Tabs tabs={REQUEST_TABS} active={tab} onChange={setTab} label="Request types" />
      <ReviewList key={tab} kind={REQUEST_KINDS[tab]} scope={scope} />
    </>
  );
}
