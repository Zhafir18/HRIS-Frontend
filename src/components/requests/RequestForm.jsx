import { useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import { endsNextDay, hoursBetween, wibDate } from "../attendance/workHours";
import Button from "../ui/Button";
import { confirmDiscard } from "../ui/confirmDialog";
import { SelectField, TextareaField, TextField } from "../ui/Field";
import Modal from "../ui/Modal";
import { REQUEST_KINDS, formatDuration } from "./requestKinds";

const DAYS_BACK = 31;
const DAYS_AHEAD = 31;
const MAX_OVERTIME_HOURS = 12;

const EMPTY = {
  corrections: { date: "", check_in: "", check_out: "", work_mode: "WFO", reason: "" },
  overtime: { date: "", start_time: "", end_time: "", reason: "" },
};

/** Dialog for a new request. tab: "corrections" or "overtime". */
export default function RequestForm({ tab, title, description, onClose, onSaved }) {
  const isOvertime = tab === "overtime";
  const [form, setForm] = useState(EMPTY[tab]);
  const [isSaving, setIsSaving] = useState(false);

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const [startName, endName] = isOvertime ? ["start_time", "end_time"] : ["check_in", "check_out"];
  const start = form[startName];
  const end = form[endName];
  const hasTimes = Boolean(start && end);
  const hours = hasTimes ? hoursBetween(start, end) : 0;

  let problem = "";
  if (hasTimes && isOvertime && hours > MAX_OVERTIME_HOURS) {
    problem = `Overtime can be at most ${MAX_OVERTIME_HOURS} hours.`;
  } else if (hasTimes && !isOvertime && endsNextDay(start, end)) {
    problem = "Check-out must be after check-in.";
  }

  const close = async () => {
    const isEdited = Object.keys(form).some((name) => form[name] !== EMPTY[tab][name]);
    if (isEdited && !(await confirmDiscard("Discard this request?"))) return;
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    if (problem) return;
    setIsSaving(true);
    try {
      await api.post(REQUEST_KINDS[tab].path, { ...form, reason: form.reason.trim() });
      onSaved();
      Swal.fire({
        icon: "success",
        title: "Request submitted",
        text: "It has been sent for approval.",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not submit request", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={close} isBusy={isSaving} title={title} description={description}>
      <form onSubmit={submit} className="space-y-4">
        <TextField
          id="request-date"
          label="Date"
          type="date"
          required
          min={wibDate(-DAYS_BACK)}
          max={wibDate(isOvertime ? DAYS_AHEAD : -1)}
          hint={
            isOvertime
              ? `Up to ${DAYS_BACK} days ago or ${DAYS_AHEAD} days ahead.`
              : `Yesterday or earlier, up to ${DAYS_BACK} days ago.`
          }
          {...field("date")}
        />

        <div className="grid grid-cols-2 gap-3">
          <TextField
            id="request-start"
            label={isOvertime ? "Start time (WIB)" : "Check-in (WIB)"}
            type="time"
            required
            {...field(startName)}
          />
          <TextField
            id="request-end"
            label={isOvertime ? "End time (WIB)" : "Check-out (WIB)"}
            type="time"
            required
            aria-describedby="request-times"
            {...field(endName)}
          />
        </div>

        <p
          id="request-times"
          role="status"
          className={`!mt-2 text-sm empty:hidden ${problem ? "text-rose-600" : "text-ink-600"}`}
        >
          {problem ||
            (hasTimes &&
              isOvertime &&
              `${formatDuration(hours)}${endsNextDay(start, end) ? ", ends the next day" : ""}`)}
        </p>

        {!isOvertime && (
          <SelectField id="request-mode" label="Work mode" {...field("work_mode")}>
            <option value="WFO">Office (WFO)</option>
            <option value="WFH">Home (WFH)</option>
          </SelectField>
        )}

        <TextareaField
          id="request-reason"
          label="Reason"
          required
          rows={4}
          maxLength={500}
          placeholder={isOvertime ? "What is the overtime for?" : "What went wrong that day?"}
          {...field("reason")}
        />

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" className="flex-1" onClick={close} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" loading={isSaving} disabled={Boolean(problem)} className="flex-1">
            Submit request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
