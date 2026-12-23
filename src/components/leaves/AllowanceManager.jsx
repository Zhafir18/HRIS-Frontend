import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import useLeaveStore from "../../store/LeaveStore";
import { errorMessage } from "../../store/TaskStore";
import Button from "../ui/Button";
import { TextField } from "../ui/Field";
import Modal from "../ui/Modal";
import Pagination from "../ui/Pagination";
import SearchInput from "../ui/SearchInput";
import BalanceTable from "./BalanceTable";
import { formatDays } from "./leaveFormat";

const PAGE_SIZE = 10;

export default function AllowanceManager() {
  const { allowances, fetchAllowances, updateAllowance, loading } = useLeaveStore();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null); // { user, balance }
  const [form, setForm] = useState({ quota: "", adjustment: "" });
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(
    () =>
      fetchAllowances({ page, limit: PAGE_SIZE, search: search || undefined }).catch((err) =>
        Swal.fire({ icon: "error", title: "Could not load allowances", text: errorMessage(err) }),
      ),
    [fetchAllowances, page, search],
  );

  useEffect(() => {
    load();
  }, [load]);

  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const closeModal = useCallback(() => setEditing(null), []);

  const open = (row) => {
    setForm({ quota: String(row.balance.quota), adjustment: String(row.balance.adjustment) });
    setEditing(row);
  };

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateAllowance(editing.user.id, {
        quota: Number(form.quota),
        adjustment: Number(form.adjustment),
      });
      setEditing(null);
      load();
      Swal.fire({ icon: "success", title: "Allowance saved", timer: 1800, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save allowance", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const balance = editing?.balance;
  const left = balance
    ? balance.carried + Number(form.quota) + Number(form.adjustment) - balance.used - balance.pending
    : 0;

  return (
    <div className="space-y-4">
      <SearchInput
        value={search}
        onChange={(e) => changeSearch(e.target.value)}
        onClear={() => changeSearch("")}
        placeholder="Search employee"
        className="w-full sm:w-64"
      />

      <BalanceTable
        rows={allowances.items}
        loading={loading}
        emptyText="No employees match this search."
        onEdit={open}
      />

      <Pagination
        currentPage={page}
        totalItems={allowances.total}
        itemsPerPage={PAGE_SIZE}
        onPageChange={setPage}
      />

      <Modal
        isOpen={Boolean(editing)}
        onClose={closeModal}
        isBusy={isSaving}
        title={`Annual leave for ${editing?.user.username}`}
        description={`Changes apply to ${balance?.year}.`}
      >
        <form onSubmit={save} className="space-y-4">
          <TextField
            id="quota"
            label="Yearly quota"
            type="number"
            min={0}
            max={365}
            step={1}
            required
            hint="Also used for the following years."
            value={form.quota}
            onChange={(e) => setForm({ ...form, quota: e.target.value })}
          />
          <TextField
            id="adjustment"
            label="Adjustment"
            type="number"
            min={-365}
            max={365}
            step={1}
            required
            hint={`Added once to ${balance?.year}. Use a negative number to take days away.`}
            value={form.adjustment}
            onChange={(e) => setForm({ ...form, adjustment: e.target.value })}
          />
          <p className="rounded-lg bg-ink-50 px-3 py-2 text-sm text-ink-600">
            Left after this change:{" "}
            <span className="font-medium text-ink-900">{formatDays(left)}</span>
          </p>
          <div className="flex gap-2 pt-1">
            <Button variant="secondary" className="flex-1" onClick={closeModal} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" loading={isSaving} className="flex-1">
              Save changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
