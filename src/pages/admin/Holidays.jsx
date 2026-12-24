import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { wibDate } from "../../components/attendance/workHours";
import Wrapper from "../../components/layouts/Wrapper";
import Button from "../../components/ui/Button";
import { TextField } from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";
import useLeaveStore from "../../store/LeaveStore";
import { errorMessage } from "../../store/TaskStore";

const EMPTY_FORM = { date: "", name: "" };

const selectClass =
  "h-9 rounded-lg border border-ink-200 bg-surface px-2.5 text-sm text-ink-700 transition-colors hover:border-ink-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15";

const formatLong = (date) =>
  new Date(date).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC", // a calendar date, not a moment
  });

export default function Holidays() {
  const { holidays, fetchHolidays, saveHoliday, deleteHoliday, loading } = useLeaveStore();
  const [year, setYear] = useState(() => wibDate().slice(0, 4));
  const [editing, setEditing] = useState(null); // null = closed, {} = new
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(
    () =>
      fetchHolidays().catch((err) =>
        Swal.fire({ icon: "error", title: "Could not load holidays", text: errorMessage(err) }),
      ),
    [fetchHolidays],
  );

  useEffect(() => {
    load();
  }, [load]);

  const thisYear = Number(wibDate().slice(0, 4));
  const years = [
    ...new Set([thisYear, thisYear + 1, ...holidays.map(({ date }) => Number(date.slice(0, 4)))]),
  ].sort();
  const shown = holidays.filter(({ date }) => date.startsWith(year));

  const closeModal = useCallback(() => setEditing(null), []);

  const open = (holiday) => {
    setForm(holiday ? { date: holiday.date, name: holiday.name } : EMPTY_FORM);
    setEditing(holiday || {});
  };

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveHoliday(editing.id, form);
      setEditing(null);
      setYear(form.date.slice(0, 4));
      load();
      Swal.fire({ icon: "success", title: "Holiday saved", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save holiday", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (holiday) => {
    const { isConfirmed } = await Swal.fire({
      title: "Delete this holiday?",
      text: `Leave on ${formatLong(holiday.date)} will use annual leave again.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#565651",
      reverseButtons: true,
    });
    if (!isConfirmed) return;
    try {
      await deleteHoliday(holiday.id);
      load();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not delete holiday", text: errorMessage(err) });
    }
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Holidays"
          description="Public holidays and shared leave days. They do not use annual leave."
        >
          <select
            className={selectClass}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            aria-label="Year"
          >
            {years.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <Button onClick={() => open(null)}>Add holiday</Button>
        </PageHeader>

        <TableWrapper>
          <THead>
            <TH>Date</TH>
            <TH>Name</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {shown.length > 0 ? (
              shown.map((holiday) => (
                <TR key={holiday.id}>
                  <TD className="whitespace-nowrap">{formatLong(holiday.date)}</TD>
                  <TD className="font-medium text-ink-900">{holiday.name}</TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => open(holiday)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(holiday)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={3} loading={loading}>
                No holidays in {year} yet. Add them so they are not counted as leave.
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Modal
          isOpen={Boolean(editing)}
          onClose={closeModal}
          isBusy={isSaving}
          title={editing?.id ? "Edit holiday" : "Add holiday"}
        >
          <form onSubmit={save} className="space-y-4">
            <TextField
              id="holiday-date"
              label="Date"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <TextField
              id="holiday-name"
              label="Name"
              required
              maxLength={100}
              placeholder="Tahun Baru"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <div className="flex gap-2 pt-1">
              <Button variant="secondary" className="flex-1" onClick={closeModal} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" loading={isSaving} className="flex-1">
                Save holiday
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
