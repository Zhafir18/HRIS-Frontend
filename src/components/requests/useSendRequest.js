import { useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { notify } from "../../store/NotificationStore";
import { errorMessage } from "../../store/TaskStore";

/** Sends a new correction or overtime request. */
export default function useSendRequest(path, onSaved) {
  const [isSaving, setIsSaving] = useState(false);

  const send = async (form) => {
    setIsSaving(true);
    try {
      await api.post(path, { ...form, reason: form.reason.trim() });
      onSaved();
      notify("Request submitted", "It has been sent for approval.");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not submit request", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  return { isSaving, send };
}
