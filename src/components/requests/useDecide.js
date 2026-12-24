import { useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { notify } from "../../store/NotificationStore";
import useInboxStore from "../../store/InboxStore";
import useLeaveStore from "../../store/LeaveStore";
import { errorMessage } from "../../store/TaskStore";
import useUserStore from "../../store/UserStore";
import { REQUEST_KINDS } from "./requestKinds";

const send = (kind, request, status, note) =>
  kind === "leave"
    ? useLeaveStore.getState().updateLeaveStatus(request, status, note)
    : api.put(`${REQUEST_KINDS[kind].path}/${request.id}/status`, { status, review_notes: note || undefined });

/** Approves or rejects a request, and tells how it went. saving is the status being saved, or null. */
export default function useDecide({ kind, request, onSettled }) {
  const [saving, setSaving] = useState(null);

  const decide = async (action, note) => {
    setSaving(action.status);
    try {
      await send(kind, request, action.status, note.trim());
      notify(action.done);
      onSettled();
    } catch (err) {
      setSaving(null);
      // Decided or cancelled by someone else meanwhile: show what it is now.
      if ([404, 409].includes(err.response?.status)) onSettled();
      Swal.fire({ icon: "error", title: "Could not update request", text: errorMessage(err) });
    }
    if (useUserStore.getState().user?.role?.name === "Admin") useInboxStore.getState().refreshCounts();
  };

  return { decide, saving };
}
