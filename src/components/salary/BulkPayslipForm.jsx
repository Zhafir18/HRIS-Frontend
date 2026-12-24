import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import useAdminStore from "../../store/AdminStore";
import { errorMessage } from "../../store/TaskStore";
import { recentMonths } from "../attendance/workHours";
import Button from "../ui/Button";
import { SelectField } from "../ui/Field";
import Modal from "../ui/Modal";
import RetryButton from "../ui/RetryButton";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../ui/Table";
import { formatCurrency } from "./money";
import Notice from "./Notice";
import { monthLabel, splitMonth } from "./payslip";
import { shortNotice } from "./statutory";

const MONTHS_BACK = 24;
const GROUP_SIZE = 20;
const NOT_LOADED = { key: "", draft: null, error: "" };

const countOf = (count) => `${count} ${count === 1 ? "payslip" : "payslips"}`;

// Ready first, then what needs a look, then what cannot be made.
const rank = ({ problem, notices }) => (problem ? 2 : Math.min(notices.length, 1));

function Row({ row, reason, isSelected, isDisabled, onToggle }) {
  const { user, net, tax, problem, notices } = row;
  return (
    <TR>
      <TD>
        <input
          type="checkbox"
          aria-label={`Select ${user.username}`}
          className="h-4 w-4 cursor-pointer accent-brand-600 disabled:cursor-not-allowed"
          checked={isSelected}
          disabled={isDisabled || Boolean(problem)}
          onChange={onToggle}
        />
      </TD>
      <TD>
        <div className="font-medium text-ink-900 [overflow-wrap:anywhere]">{user.username}</div>
        {tax !== null && <div className="text-xs tabular-nums sm:hidden">PPh 21 {formatCurrency(tax)}</div>}
        {reason && <div className="text-xs text-rose-600">Not created: {reason}</div>}
        {problem && !reason && <div className="text-xs text-ink-500">{problem}</div>}
        {notices.map((notice) => (
          <div key={notice.code} className="text-xs text-amber-700">
            {shortNotice(notice)}
          </div>
        ))}
      </TD>
      <TD className="hidden whitespace-nowrap text-right tabular-nums sm:table-cell">{tax === null ? "—" : formatCurrency(tax)}</TD>
      <TD className="whitespace-nowrap text-right font-medium tabular-nums text-ink-900">
        {net === null ? "—" : formatCurrency(net)}
      </TD>
    </TR>
  );
}

/** Dialog that makes the payslips of a department, or of everyone, for one month. */
export default function BulkPayslipForm({ onClose, onSaved }) {
  const { departments, fetchDepartments } = useAdminStore();
  const [months] = useState(() => recentMonths(MONTHS_BACK));
  const [selection, setSelection] = useState({ department_id: "", period: months[0] });
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState(NOT_LOADED);
  // period and department say which list the ids were picked from.
  const [picked, setPicked] = useState({ list: "", ids: new Set() });
  const [reasons, setReasons] = useState({}); // why slips were refused, by employee
  const [progress, setProgress] = useState(null);

  const list = JSON.stringify(selection);
  const key = JSON.stringify({ list, version });

  useEffect(() => {
    fetchDepartments().catch(() => {});
  }, [fetchDepartments]);

  useEffect(() => {
    const { list } = JSON.parse(key);
    const { department_id, period } = JSON.parse(list);
    let isCurrent = true;
    api
      .get("/salary/bulk-draft", { params: { ...splitMonth(period), department_id: department_id || undefined } })
      .then((res) => {
        if (!isCurrent) return;
        const draft = res.data.data;
        draft.rows.sort((a, b) => rank(a) - rank(b));
        setLoaded({ key, draft, error: "" });
        const ready = draft.rows.filter((row) => rank(row) === 0).map(({ user }) => user.id);
        // The same list again, after some were refused: keep what the Admin picked.
        setPicked((now) => (now.list === list ? now : { list, ids: new Set(ready) }));
      })
      .catch((err) => isCurrent && setLoaded({ key, draft: null, error: errorMessage(err) }));
    return () => {
      isCurrent = false;
    };
  }, [key]);

  const { draft, error } = loaded.key === key ? loaded : NOT_LOADED;
  const isSaving = progress !== null;
  const rows = draft?.rows ?? [];
  const possible = rows.filter(({ problem }) => !problem);
  const chosen = possible.filter(({ user }) => picked.ids.has(user.id));
  const total = chosen.reduce((sum, { net }) => sum + Math.round(net * 100), 0) / 100;

  const setSelected = (ids) => setPicked({ list, ids: new Set(ids) });

  const select = (change) => {
    setReasons({});
    setSelection({ ...selection, ...change });
  };

  const toggle = (id) => {
    const next = new Set(picked.ids);
    if (!next.delete(id)) next.add(id);
    setSelected(next);
  };

  const toggleAll = () =>
    setSelected(chosen.length === possible.length ? [] : possible.map(({ user }) => user.id));

  const save = async (e) => {
    e.preventDefault();
    const slips = chosen.map(({ user, net, tax }) => ({ user_id: user.id, expected_net: net, expected_tax: tax }));
    const refused = {};
    let count = 0;
    let problem = "";
    setProgress(0);
    // In groups, so one request does not take too long.
    for (let i = 0; i < slips.length && !problem; i += GROUP_SIZE) {
      try {
        const group = slips.slice(i, i + GROUP_SIZE);
        const res = await api.post("/salary/bulk", { ...splitMonth(selection.period), rows: group });
        count += res.data.data.created.length;
        for (const { user_id, reason } of res.data.data.failed) refused[user_id] = reason;
        setProgress(i + group.length);
      } catch (err) {
        problem = errorMessage(err);
      }
    }
    setProgress(null);

    if (count === slips.length) {
      onSaved();
      onClose();
      Swal.fire({ icon: "success", title: `${countOf(count)} created`, timer: 1800, showConfirmButton: false });
      return;
    }
    // Load again: it shows which slips exist now, also after a lost connection.
    setReasons(refused);
    setVersion(version + 1);
    onSaved();
    const refusedCount = Object.keys(refused).length;
    Swal.fire({
      icon: "warning",
      title: "Not all payslips were created",
      text: [
        problem && `It stopped early: ${problem}. The list shows which payslips exist now.`,
        refusedCount > 0 && `${refusedCount} could not be created. The reasons are in the list.`,
      ]
        .filter(Boolean)
        .join(" "),
    });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      isBusy={isSaving}
      title="Create payslips"
      description="Each one starts as pending, with the lines from attendance, BPJS and PPh 21."
      maxWidth="max-w-3xl"
    >
      <form onSubmit={save} className="space-y-4 [&_input]:scroll-mb-32">
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            id="bulk-department"
            label="Department"
            disabled={isSaving}
            value={selection.department_id}
            onChange={(e) => select({ department_id: e.target.value })}
          >
            <option value="">All departments</option>
            {departments.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
          <SelectField
            id="bulk-month"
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

        {draft && !draft.month_finished && (
          <Notice>{monthLabel(selection.period)} is not over yet, so these figures can still change.</Notice>
        )}
        {draft && !draft.has_holidays && (
          <Notice>
            No holidays are listed for {monthLabel(selection.period)}. If there were any, add them on the Holidays page
            first, or they count as absent.
          </Notice>
        )}

        <TableWrapper className="[&_:is(.td,.th)]:px-3">
          <THead>
            <th className="th w-10">
              <input
                type="checkbox"
                aria-label="Select all"
                className="h-4 w-4 cursor-pointer align-middle accent-brand-600 disabled:cursor-not-allowed"
                checked={possible.length > 0 && chosen.length === possible.length}
                disabled={isSaving || possible.length === 0}
                onChange={toggleAll}
              />
            </th>
            <TH>Employee</TH>
            <TH className="hidden text-right sm:table-cell">PPh 21</TH>
            <TH className="text-right">Net pay</TH>
          </THead>
          <TBody>
            {rows.map((row) => (
              <Row
                key={row.user.id}
                row={row}
                reason={reasons[row.user.id]}
                isSelected={!row.problem && picked.ids.has(row.user.id)}
                isDisabled={isSaving}
                onToggle={() => toggle(row.user.id)}
              />
            ))}
            {rows.length === 0 && (
              <EmptyRow colSpan={4} loading={!draft && !error}>
                {error ? (
                  <>
                    Could not load the payslips: {error} <RetryButton onClick={() => setVersion(version + 1)} />
                  </>
                ) : (
                  "This department has no employees."
                )}
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        {/* Stays in view while the list scrolls; covers the padding of the dialog. */}
        <div className="sticky -bottom-5 -mx-5 !-mb-5 space-y-3 border-t border-ink-200 bg-surface px-5 py-4">
          <p role="status" className="flex justify-between gap-4 text-base font-semibold text-ink-900">
            {isSaving ? (
              `Processed ${progress} of ${chosen.length}`
            ) : (
              <>
                <span>Total net pay</span>
                <span className="tabular-nums">{formatCurrency(total)}</span>
              </>
            )}
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" loading={isSaving} disabled={chosen.length === 0} className="flex-1">
              {chosen.length === 0 ? "Create payslips" : `Create ${countOf(chosen.length)}`}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
