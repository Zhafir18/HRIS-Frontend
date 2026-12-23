import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { formatHours, lateFrom, wibDate } from "../../components/attendance/workHours";
import Wrapper from "../../components/layouts/Wrapper";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import { TextField } from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import RetryButton from "../../components/ui/RetryButton";
import Skeleton from "../../components/ui/Skeleton";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";
import { errorMessage, formatDate } from "../../store/TaskStore";
import useWorkScheduleStore from "../../store/WorkScheduleStore";

const formatGrace = (minutes) => `${minutes} ${Number(minutes) === 1 ? "minute" : "minutes"}`;

function CurrentHours({ current, loading, error, onRetry }) {
  if (!current) {
    return (
      <div className="surface p-5">
        <p className="text-sm text-ink-500">Work hours now</p>
        {loading || !error ? (
          <Skeleton className="mt-3 h-7 w-40" />
        ) : (
          <p className="mt-2 text-sm text-rose-600">
            Could not load the work hours: {error} <RetryButton onClick={onRetry} />
          </p>
        )}
      </div>
    );
  }
  return (
    <div className="surface p-5">
      <p className="text-sm text-ink-500">Work hours now</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-ink-900">{formatHours(current)}</p>
      <p className="mt-1 text-sm text-ink-600">
        Monday to Friday, for everyone. Checking in at {lateFrom(current)} WIB or later counts as late.
      </p>
      {!current.effective_from && (
        <p className="mt-1 text-sm text-ink-500">These are the default hours. Nobody has changed them yet.</p>
      )}
    </div>
  );
}

export default function WorkHours() {
  const { current, upcoming, history, loading, error, fetchSchedule, saveSchedule, deleteSchedule } =
    useWorkScheduleStore();
  const [form, setForm] = useState(null); // null = closed
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  const today = wibDate();
  const rows =
    upcoming && !history.some(({ id }) => id === upcoming.id) ? [upcoming, ...history] : history;

  const statusOf = (row) => {
    if (row.effective_from > today) return { label: "Upcoming", tone: "brand" };
    return row.id === current?.id ? { label: "In use", tone: "success" } : { label: "Past", tone: "neutral" };
  };

  const closeModal = useCallback(() => setForm(null), []);
  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const open = (row) => {
    const from = row || current;
    setIsEditing(Boolean(row));
    setForm({
      effective_from: row ? row.effective_from : today,
      start_time: from?.start_time ?? "08:00",
      end_time: from?.end_time ?? "17:00",
      grace_minutes: String(from?.grace_minutes ?? 0),
    });
  };

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveSchedule({ ...form, grace_minutes: Number(form.grace_minutes) });
      setForm(null);
      fetchSchedule();
      Swal.fire({ icon: "success", title: "Work hours saved", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save work hours", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (row) => {
    const { isConfirmed } = await Swal.fire({
      title: "Delete this change?",
      text: `The work hours will not change on ${formatDate(row.effective_from)}.`,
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
      await deleteSchedule(row.id);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not delete the change", text: errorMessage(err) });
    }
    fetchSchedule();
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader title="Work hours" description="One schedule for the whole company.">
          <Button onClick={() => open(null)}>Change work hours</Button>
        </PageHeader>

        <CurrentHours current={current} loading={loading} error={error} onRetry={fetchSchedule} />

        <TableWrapper>
          <THead>
            <TH>From</TH>
            <TH>Hours</TH>
            <TH>Grace</TH>
            <TH>Late from (WIB)</TH>
            <TH>Status</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {rows.length > 0 ? (
              rows.map((row) => {
                const status = statusOf(row);
                return (
                  <TR key={row.id}>
                    <TD className="whitespace-nowrap font-medium text-ink-900">{formatDate(row.effective_from)}</TD>
                    <TD className="whitespace-nowrap tabular-nums">{formatHours(row)}</TD>
                    <TD className="whitespace-nowrap">{formatGrace(row.grace_minutes)}</TD>
                    <TD className="tabular-nums">{lateFrom(row)}</TD>
                    <TD>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        {row.effective_from >= today && (
                          <button
                            type="button"
                            onClick={() => open(row)}
                            className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                          >
                            Edit
                          </button>
                        )}
                        {row.effective_from > today && (
                          <button
                            type="button"
                            onClick={() => remove(row)}
                            className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </TD>
                  </TR>
                );
              })
            ) : (
              <EmptyRow colSpan={6} loading={loading}>
                {error ? "Could not load the changes." : "No changes yet."}
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Modal
          isOpen={Boolean(form)}
          onClose={closeModal}
          isBusy={isSaving}
          title={isEditing ? "Edit work hours" : "Change work hours"}
          description="Days before the start date keep their own hours."
        >
          {form && (
            <form onSubmit={save} className="space-y-4">
              <TextField
                id="effective-from"
                label="Start date"
                type="date"
                required
                min={today}
                disabled={isEditing}
                hint={isEditing ? "To use another date, delete this change and add a new one." : undefined}
                value={form.effective_from}
                onChange={change("effective_from")}
              />
              <div className="grid grid-cols-2 gap-3">
                <TextField
                  id="start-time"
                  label="Start time (WIB)"
                  type="time"
                  required
                  value={form.start_time}
                  onChange={change("start_time")}
                />
                <TextField
                  id="end-time"
                  label="End time (WIB)"
                  type="time"
                  required
                  value={form.end_time}
                  onChange={change("end_time")}
                />
              </div>
              <TextField
                id="grace-minutes"
                label="Grace (minutes)"
                type="number"
                required
                min={0}
                max={120}
                step={1}
                hint={
                  form.start_time && form.grace_minutes !== ""
                    ? `Checking in at ${lateFrom(form)} WIB or later counts as late.`
                    : undefined
                }
                value={form.grace_minutes}
                onChange={change("grace_minutes")}
              />
              <div className="flex gap-2 pt-1">
                <Button variant="secondary" className="flex-1" onClick={closeModal} disabled={isSaving}>
                  Cancel
                </Button>
                <Button type="submit" loading={isSaving} className="flex-1">
                  Save work hours
                </Button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    </Wrapper>
  );
}
