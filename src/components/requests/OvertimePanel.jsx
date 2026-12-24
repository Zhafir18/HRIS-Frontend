import { useState } from "react";
import { endsNextDay, hoursBetween, wibDate } from "../attendance/workHours";
import { TextareaField, TextField } from "../ui/Field";
import FormPanel from "../ui/FormPanel";
import { REQUEST_KINDS, formatDuration } from "./requestKinds";
import useSendRequest from "./useSendRequest";

const DAYS_BACK = 31;
const DAYS_AHEAD = 31;
const MAX_HOURS = 12;

const EMPTY = { date: "", start_time: "", end_time: "", reason: "" };

/** Panel for a new overtime request. */
export default function OvertimePanel({ onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const { isSaving, send } = useSendRequest(REQUEST_KINDS.overtime.path, onSaved);

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const { start_time: start, end_time: end } = form;
  const hasTimes = Boolean(start && end);
  const hours = hasTimes ? hoursBetween(start, end) : 0;
  const isTooLong = hours > MAX_HOURS;

  return (
    <FormPanel
      title="Request overtime"
      description="An end time at or before the start time means the next day."
      values={form}
      onClose={onClose}
      onSubmit={() => send(form)}
      isSaving={isSaving}
      canSubmit={!isTooLong}
      submitLabel="Submit request"
    >
      <TextField
        id="request-date"
        label="Date"
        type="date"
        required
        min={wibDate(-DAYS_BACK)}
        max={wibDate(DAYS_AHEAD)}
        hint={`Up to ${DAYS_BACK} days ago or ${DAYS_AHEAD} days ahead.`}
        {...field("date")}
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField id="request-start" label="Start time (WIB)" type="time" required {...field("start_time")} />
        <TextField
          id="request-end"
          label="End time (WIB)"
          type="time"
          required
          aria-describedby="request-times"
          {...field("end_time")}
        />
      </div>
      <p
        id="request-times"
        role="status"
        className={`!mt-2 text-sm empty:hidden ${isTooLong ? "text-rose-600" : "text-ink-600"}`}
      >
        {isTooLong
          ? `Overtime can be at most ${MAX_HOURS} hours.`
          : hasTimes && `${formatDuration(hours)}${endsNextDay(start, end) ? ", ends the next day" : ""}`}
      </p>
      <TextareaField
        id="request-reason"
        label="Reason"
        required
        rows={4}
        maxLength={500}
        placeholder="What is the overtime for?"
        {...field("reason")}
      />
    </FormPanel>
  );
}
