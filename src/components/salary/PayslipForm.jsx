import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import { recentMonths } from "../attendance/workHours";
import Button from "../ui/Button";
import confirmDialog, { confirmDiscard } from "../ui/confirmDialog";
import { SelectField, TextField } from "../ui/Field";
import Input, { Select } from "../ui/Input";
import Modal from "../ui/Modal";
import RetryButton from "../ui/RetryButton";
import Skeleton from "../ui/Skeleton";
import AttendanceFigures from "./AttendanceFigures";
import { formatCurrency } from "./money";
import Notice from "./Notice";
import { MAX_LINES, followBase, monthLabel, netPay, newLine, splitMonth, toItem, toLines } from "./payslip";
import StatutoryFields from "./StatutoryFields";
import useStatutory from "./useStatutory";

const MONTHS_BACK = 24;
const NOT_LOADED = { key: "", draft: null, error: "" };

function LineFields({ line, number, onChange, onRemove }) {
  const change = (name) => (e) => onChange({ [name]: e.target.value });
  return (
    <li className="grid grid-cols-[1fr_auto] gap-2 rounded-lg border border-ink-200 p-2 sm:grid-cols-[8.5rem_1fr_9rem_auto] sm:border-0 sm:p-0">
      <Select value={line.type} onChange={change("type")} aria-label={`Type of line ${number}`}>
        <option value="EARNING">Earning</option>
        <option value="DEDUCTION">Deduction</option>
      </Select>
      <Input
        value={line.label}
        onChange={change("label")}
        required
        maxLength={100}
        placeholder="Description"
        aria-label={`Description of line ${number}`}
        className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
      />
      <Input
        type="number"
        value={line.amount}
        onChange={change("amount")}
        required
        min={0.01}
        step="0.01"
        placeholder="Amount"
        aria-label={`Amount of line ${number}`}
        className="col-span-2 row-start-3 sm:col-span-1 sm:row-start-auto"
      />
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove line ${number}`}
        className="rounded-md px-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
      >
        Remove
      </button>
    </li>
  );
}

/** Dialog that makes a payslip from the draft of an employee and a month. */
export default function PayslipForm({ employees, employeesError, onRetryEmployees, onClose, onSaved }) {
  // Next month first, for salaries that are prepared early.
  const [months] = useState(() => recentMonths(MONTHS_BACK + 1, 1));
  const [selection, setSelection] = useState({ user_id: "", period: months[1] });
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState(NOT_LOADED);
  const [base, setBase] = useState("");
  const [lines, setLines] = useState([]);
  const [keptKinds, setKeptKinds] = useState([]); // suggestions changed or removed by hand
  const [labels, setLabels] = useState({}); // new names of suggestions, by kind
  const [isAuto, setIsAuto] = useState(true); // BPJS and PPh 21
  const [isLeaving, setIsLeaving] = useState(false);
  const [isEdited, setIsEdited] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const key = JSON.stringify(selection);

  useEffect(() => {
    const { user_id, period } = JSON.parse(key);
    if (!user_id) return;
    // The draft of an earlier choice is ignored when it arrives late.
    let isCurrent = true;
    api
      .get("/salary/draft", { params: { user_id, ...splitMonth(period) } })
      .then((res) => {
        if (!isCurrent) return;
        const draft = res.data.data;
        setLoaded({ key, draft, error: "" });
        setBase(draft.base_salary == null ? "" : String(draft.base_salary));
        setLines(toLines(draft.items));
        setKeptKinds([]);
        setLabels({});
        setIsLeaving(false);
        setIsAuto(true);
      })
      .catch((err) => isCurrent && setLoaded({ key, draft: null, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [key, version]);

  const { draft, error } = loaded.key === key ? loaded : NOT_LOADED;
  const period = splitMonth(selection.period);
  const slip = { user_id: selection.user_id, ...period, base_salary: Number(base), is_final: isLeaving };
  const statutory = useStatutory(
    // Lines that are still being typed: without an amount they do not count, without a label they do.
    draft && isAuto
      ? {
          ...slip,
          items: lines
            .map(toItem)
            .filter(({ amount }) => amount > 0)
            .map((item) => ({ ...item, label: item.label || "Line" })),
        }
      : null,
  );
  const net = isAuto ? statutory.data?.net : netPay(base, lines);
  const isReady = draft && (!isAuto || statutory.isCurrent);
  const isNegative = net < 0;
  // A typed base salary can add suggestions to a list that is already full.
  const hasTooMany = lines.length > MAX_LINES;

  const select = async (change) => {
    if (isEdited) {
      const isSure = await confirmDialog({
        title: "Replace your changes?",
        text: "Another employee or month loads a new draft. The lines you edited will be lost.",
        confirmText: "Replace",
        cancelText: "Keep editing",
      });
      if (!isSure) return;
    }
    setIsEdited(false);
    setSelection({ ...selection, ...change });
  };

  const close = async () => {
    if (isEdited && !(await confirmDiscard("Discard this payslip?"))) return;
    onClose();
  };

  const changeBase = (e) => {
    setBase(e.target.value);
    setLines(followBase({ lines, keptKinds, labels, attendance: draft.attendance, base: Number(e.target.value) }));
    setIsEdited(true);
  };

  const updateLines = (next) => {
    setLines(next);
    setIsEdited(true);
  };

  // With another amount or type, a suggestion no longer follows the base salary.
  const keep = ({ kind }) => kind && setKeptKinds([...keptKinds, kind]);

  const changeLine = (line, change) => {
    updateLines(lines.map((other) => (other.id === line.id ? { ...other, ...change } : other)));
    if (!("label" in change)) keep(line);
    else if (line.kind) setLabels({ ...labels, [line.kind]: change.label });
  };

  const removeLine = (line) => {
    updateLines(lines.filter((other) => other.id !== line.id));
    keep(line);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!isReady || isNegative || hasTooMany) return;
    setIsSaving(true);
    try {
      const { is_final, ...manual } = slip;
      const calculated = isAuto && {
        auto_statutory: true,
        is_final,
        expected_net: net,
        expected_tax: statutory.data.tax?.withheld ?? null,
      };
      await api.post("/salary", { ...manual, items: lines.map(toItem), ...calculated });
      onSaved();
      Swal.fire({ icon: "success", title: "Payslip created", timer: 1800, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not create the payslip", text: errorMessage(err) });
      statutory.reload();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={close}
      isBusy={isSaving}
      title="Create payslip"
      description="It starts as pending until it is paid."
      maxWidth="max-w-2xl"
    >
      {/* The margins keep a focused field above the bar at the bottom. */}
      <form onSubmit={save} className="space-y-4 [&_input]:scroll-mb-40 [&_select]:scroll-mb-40">
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            id="payslip-employee"
            label="Employee"
            required
            disabled={isSaving}
            value={selection.user_id}
            onChange={(e) => select({ user_id: e.target.value })}
          >
            <option value="" disabled>
              Select employee
            </option>
            {employees.map(({ id, username, email }) => (
              <option key={id} value={id}>
                {username} ({email})
              </option>
            ))}
          </SelectField>
          <SelectField
            id="payslip-month"
            label="Month"
            disabled={isSaving}
            value={selection.period}
            onChange={(e) => select({ period: e.target.value })}
          >
            {months.map((value) => (
              <option key={value} value={value}>
                {monthLabel(value)}
              </option>
            ))}
          </SelectField>
        </div>

        {employeesError && (
          <p role="alert" className="text-sm text-rose-600">
            Could not load the employees: {employeesError} <RetryButton onClick={onRetryEmployees} />
          </p>
        )}
        {!selection.user_id && !employeesError && (
          <p className="text-sm text-ink-500">Choose an employee to load the draft.</p>
        )}

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            Could not load the draft: {error}{" "}
            <RetryButton
              onClick={() => {
                setLoaded(NOT_LOADED);
                setVersion(version + 1);
              }}
            />
          </p>
        )}

        {selection.user_id && !draft && !error && (
          <div role="status" className="space-y-3">
            <span className="sr-only">Loading the draft</span>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}

        {draft && (
          <>
            {!draft.month_finished && (
              <Notice>{monthLabel(selection.period)} is not over yet, so these figures can still change.</Notice>
            )}
            {!draft.has_holidays && (
              <Notice>
                No holidays are listed for {monthLabel(selection.period)}. If there were any, add them on the Holidays
                page first, or they count as absent.
              </Notice>
            )}

            <AttendanceFigures attendance={draft.attendance} />

            <TextField
              id="payslip-base"
              label="Base salary (IDR)"
              type="number"
              required
              min={0}
              step="0.01"
              hint={base ? formatCurrency(base) : undefined}
              value={base}
              onChange={changeBase}
            />
            {!draft.base_salary && (
              <Notice>
                This employee has no base salary yet. Enter it here for this payslip, or save it under Details on the
                Employees page.
              </Notice>
            )}

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-ink-700">Earnings and deductions</legend>
              <ul className="space-y-2">
                {lines.map((line, i) => (
                  <LineFields
                    key={line.id}
                    line={line}
                    number={i + 1}
                    onChange={(change) => changeLine(line, change)}
                    onRemove={() => removeLine(line)}
                  />
                ))}
              </ul>
              {lines.length === 0 && <p className="text-sm text-ink-500">No lines.</p>}
              {draft.attendance.overtime_hours > 0 && !draft.overtime_rate && (
                <p className="text-sm text-ink-500">Overtime is not included: no rate per hour is set.</p>
              )}
              <Button
                variant="secondary"
                disabled={lines.length >= MAX_LINES}
                onClick={() => updateLines([...lines, newLine()])}
              >
                Add line
              </Button>
              {lines.length >= MAX_LINES && (
                <p className={`text-sm ${hasTooMany ? "text-rose-600" : "text-ink-500"}`}>
                  A payslip has at most {MAX_LINES} lines.
                  {hasTooMany && ` Remove ${lines.length - MAX_LINES} to save it.`}
                </p>
              )}
            </fieldset>

            <StatutoryFields
              isOn={isAuto}
              onToggle={(e) => {
                setIsAuto(e.target.checked);
                setIsEdited(true);
              }}
              isLeaving={isLeaving}
              onLeaving={(e) => {
                setIsLeaving(e.target.checked);
                setIsEdited(true);
              }}
              isDecember={period.month === 12}
              result={statutory}
            />
          </>
        )}

        {/* Stays in view while the lines scroll; covers the padding of the dialog. */}
        <div className="sticky -bottom-5 -mx-5 !-mb-5 space-y-3 border-t border-ink-200 bg-surface px-5 py-4">
          {draft && (
            <div role="status">
              <p className="flex justify-between gap-4 text-base font-semibold text-ink-900">
                <span>Net pay</span>
                <span className="tabular-nums">{isReady ? formatCurrency(net) : statutory.error ? "—" : "Calculating…"}</span>
              </p>
              {isNegative && (
                <p className="mt-1 text-sm text-rose-600">
                  The deductions are higher than the pay. Lower them to save this payslip.
                </p>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={close} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" loading={isSaving} disabled={!isReady || isNegative || hasTooMany} className="flex-1">
              Create payslip
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
