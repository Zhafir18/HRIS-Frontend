import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import { errorMessage } from "../../store/TaskStore";
import { wibDate } from "../attendance/workHours";
import Button from "../ui/Button";
import confirmDialog from "../ui/confirmDialog";
import { SelectField, TextField } from "../ui/Field";
import Input, { Select } from "../ui/Input";
import Modal from "../ui/Modal";
import Skeleton from "../ui/Skeleton";
import AttendanceFigures from "./AttendanceFigures";
import { formatCurrency } from "./money";
import { MAX_LINES, followBase, netPay, newLine, periodLabel, toLines } from "./payslip";

const MONTHS_BACK = 24;
const NOT_LOADED = { key: "", draft: null, error: "" };

// Next month first, for salaries that are prepared early.
const recentMonths = () => {
  const [year, month] = wibDate().split("-").map(Number);
  return Array.from({ length: MONTHS_BACK + 2 }, (_, i) =>
    new Date(Date.UTC(year, month - i, 1)).toISOString().slice(0, 7),
  );
};

const splitMonth = (value) => {
  const [year, month] = value.split("-").map(Number);
  return { year, month };
};

const labelOf = (value) => {
  const { year, month } = splitMonth(value);
  return periodLabel(year, month);
};

function Notice({ children }) {
  return (
    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">{children}</p>
  );
}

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
export default function PayslipForm({ employees, onClose, onSaved }) {
  const [months] = useState(recentMonths);
  const [selection, setSelection] = useState({ user_id: "", period: months[1] });
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState(NOT_LOADED);
  const [base, setBase] = useState("");
  const [lines, setLines] = useState([]);
  const [keptKinds, setKeptKinds] = useState([]); // suggestions changed or removed by hand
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
      })
      .catch((err) => isCurrent && setLoaded({ key, draft: null, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [key, version]);

  const { draft, error } = loaded.key === key ? loaded : NOT_LOADED;
  const net = netPay(base, lines);
  const isNegative = net < 0;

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
    if (isSaving) return;
    if (isEdited) {
      const isSure = await confirmDialog({
        title: "Discard this payslip?",
        text: "What you entered will be lost.",
        confirmText: "Discard",
        cancelText: "Keep editing",
      });
      if (!isSure) return;
    }
    onClose();
  };

  const changeBase = (e) => {
    setBase(e.target.value);
    setLines(followBase(lines, keptKinds, draft.attendance, Number(e.target.value)));
    setIsEdited(true);
  };

  // A suggestion edited by hand no longer follows the base salary.
  const updateLines = (next, touched) => {
    setLines(next);
    if (touched?.kind) setKeptKinds([...keptKinds, touched.kind]);
    setIsEdited(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!draft || isNegative) return;
    setIsSaving(true);
    try {
      await api.post("/salary", {
        user_id: selection.user_id,
        ...splitMonth(selection.period),
        base_salary: Number(base),
        items: lines.map(({ type, label, amount }) => ({ type, label: label.trim(), amount: Number(amount) })),
      });
      onSaved();
      Swal.fire({ icon: "success", title: "Payslip created", timer: 1800, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not create the payslip", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={close}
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
                {labelOf(value)}
              </option>
            ))}
          </SelectField>
        </div>

        {!selection.user_id && <p className="text-sm text-ink-500">Choose an employee to load the draft.</p>}

        {error && (
          <p role="alert" className="text-sm text-rose-600">
            Could not load the draft: {error}{" "}
            <button
              type="button"
              onClick={() => {
                setLoaded(NOT_LOADED);
                setVersion(version + 1);
              }}
              className="font-medium text-brand-600 hover:underline"
            >
              Try again
            </button>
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
              <Notice>{labelOf(selection.period)} is not over yet, so these figures can still change.</Notice>
            )}
            {!draft.has_holidays && (
              <Notice>
                No holidays are listed for {labelOf(selection.period)}. If there were any, add them on the Holidays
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
                    onChange={(change) =>
                      updateLines(
                        lines.map((other) => (other.id === line.id ? { ...other, ...change } : other)),
                        line,
                      )
                    }
                    onRemove={() =>
                      updateLines(
                        lines.filter((other) => other.id !== line.id),
                        line,
                      )
                    }
                  />
                ))}
              </ul>
              {lines.length === 0 && <p className="text-sm text-ink-500">No lines. The net pay is the base salary.</p>}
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
                <p className="text-sm text-ink-500">A payslip has at most {MAX_LINES} lines.</p>
              )}
            </fieldset>
          </>
        )}

        {/* Stays in view while the lines scroll; covers the padding of the dialog. */}
        <div className="sticky -bottom-5 -mx-5 -mb-5 space-y-3 border-t border-ink-200 bg-surface px-5 py-4">
          {draft && (
            <div role="status">
              <p className="flex justify-between gap-4 text-base font-semibold text-ink-900">
                <span>Net pay</span>
                <span className="tabular-nums">{formatCurrency(net)}</span>
              </p>
              {isNegative && (
                <p className="mt-1 text-sm text-rose-600">
                  The deductions are higher than the pay. Lower them to save this payslip.
                </p>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" loading={isSaving} disabled={!draft || isNegative} className="flex-1">
              Create payslip
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
