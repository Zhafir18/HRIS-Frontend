import { useEffect, useState } from "react";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import { endsNextDay } from "../attendance/workHours";
import { confirmDiscard } from "../ui/confirmDialog";
import { SelectField, TextareaField, TextField } from "../ui/Field";
import PanelForm from "../ui/PanelForm";
import RetryButton from "../ui/RetryButton";
import SidePanel from "../ui/SidePanel";
import Skeleton from "../ui/Skeleton";
import { longDay, recordedTimes } from "./correctionDays";
import DayList from "./DayList";
import { REQUEST_KINDS } from "./requestKinds";
import useSendRequest from "./useSendRequest";

const { path } = REQUEST_KINDS.corrections;

const toForm = ({ date, check_in, check_out, work_mode }) => ({
  date,
  check_in: check_in ?? "",
  check_out: check_out ?? "",
  work_mode: work_mode ?? "WFO",
  reason: "",
});

/** Panel for a new correction: first the day, then the right times. */
export default function CorrectionPanel({ onClose, onSaved }) {
  const [loaded, setLoaded] = useState({ days: null, error: "" });
  const [version, setVersion] = useState(0); // a higher one loads again
  const [view, setView] = useState({ onlyAttention: false, withDaysOff: false });
  const [day, setDay] = useState(null); // null = choosing one
  const [lastDate, setLastDate] = useState("");
  const [form, setForm] = useState(null);
  const { isSaving, send } = useSendRequest(path, onSaved);

  useEffect(() => {
    let isOpen = true;
    api
      .get(`${path}/days`)
      .then((res) => isOpen && setLoaded({ days: res.data.data, error: "" }))
      .catch((err) => isOpen && setLoaded({ days: null, error: errorMessage(err) }));
    return () => {
      isOpen = false;
    };
  }, [version]);

  const pick = (picked) => {
    setDay(picked);
    setLastDate(picked.date);
    setForm(toForm(picked));
  };

  /** Leaves the form, after a question when something was filled in. */
  const leave = async (next) => {
    if (isSaving) return;
    const isEdited = day && JSON.stringify(form) !== JSON.stringify(toForm(day));
    if (isEdited && !(await confirmDiscard())) return;
    next();
  };
  const close = () => leave(onClose);

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  if (!day) {
    const { days, error } = loaded;
    return (
      <SidePanel
        onClose={close}
        title="Request correction"
        description="Choose the day to correct. Times are in WIB."
        bodyKey="days"
      >
        {error && (
          <p role="alert" className="text-sm text-rose-600">
            Could not load your attendance: {error}{" "}
            <RetryButton
              onClick={() => {
                setLoaded({ days: null, error: "" });
                setVersion(version + 1);
              }}
            />
          </p>
        )}
        {!days && !error && (
          <div role="status" className="space-y-3">
            <span className="sr-only">Loading your attendance</span>
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        )}
        {days && <DayList days={days} view={view} onView={setView} lastDate={lastDate} onPick={pick} />}
      </SidePanel>
    );
  }

  const isBackwards = Boolean(form.check_in && form.check_out) && endsNextDay(form.check_in, form.check_out);

  return (
    <SidePanel onClose={close} title={`Correct ${longDay(day.date)}`} bodyKey="form">
      <PanelForm
        onSubmit={() => send(form)}
        onCancel={() => leave(() => setDay(null))}
        cancelLabel="Back"
        submitLabel="Submit request"
        canSubmit={!isBackwards}
        isSaving={isSaving}
      >
        <dl className="space-y-1.5 rounded-lg bg-ink-50 p-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">On record</dt>
            <dd className="tabular-nums text-ink-900">{recordedTimes(day)}</dd>
          </div>
        </dl>
        <div className="grid grid-cols-2 gap-3">
          <TextField id="request-start" label="Check-in (WIB)" type="time" required {...field("check_in")} />
          <TextField
            id="request-end"
            label="Check-out (WIB)"
            type="time"
            required
            aria-describedby="request-times"
            {...field("check_out")}
          />
        </div>
        <p id="request-times" role="status" className="!mt-2 text-sm text-rose-600 empty:hidden">
          {isBackwards && "Check-out must be after check-in."}
        </p>
        <SelectField id="request-mode" label="Work mode" {...field("work_mode")}>
          <option value="WFO">Office (WFO)</option>
          <option value="WFH">Home (WFH)</option>
        </SelectField>
        <TextareaField
          id="request-reason"
          label="Reason"
          required
          rows={4}
          maxLength={500}
          placeholder="What went wrong that day?"
          {...field("reason")}
        />
      </PanelForm>
    </SidePanel>
  );
}
