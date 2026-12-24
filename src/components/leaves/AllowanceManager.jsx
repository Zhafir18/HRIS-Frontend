import { useCallback, useState } from "react";
import Swal from "sweetalert2";
import usePagedList from "../../api/usePagedList";
import useLeaveStore from "../../store/LeaveStore";
import { errorMessage } from "../../store/TaskStore";
import FilterBar from "../filters/FilterBar";
import FilterSelect from "../filters/FilterSelect";
import NoResults from "../filters/NoResults";
import { ID, TEXT } from "../filters/filterFields";
import useDepartmentOptions from "../filters/useDepartmentOptions";
import useFilters from "../filters/useFilters";
import Button from "../ui/Button";
import { TextField } from "../ui/Field";
import Modal from "../ui/Modal";
import Pagination from "../ui/Pagination";
import RetryButton from "../ui/RetryButton";
import BalanceTable from "./BalanceTable";
import { formatDays } from "./leaveFormat";

const PAGE_SIZE = 10;
const FILTERS = { search: TEXT, department_id: ID };

export default function AllowanceManager() {
  const updateAllowance = useLeaveStore((state) => state.updateAllowance);
  const filters = useFilters(FILTERS);
  const { values, set } = filters;
  const list = usePagedList("/leave-allowances", PAGE_SIZE, filters.params, filters.paging);
  const departments = useDepartmentOptions();
  const [editing, setEditing] = useState(null); // { user, balance }
  const [form, setForm] = useState({ quota: "", adjustment: "" });
  const [isSaving, setIsSaving] = useState(false);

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
      list.reload();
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
      <FilterBar filters={filters} list={list} unit={["employee", "employees"]} searchLabel="Search name or email">
        <FilterSelect
          label="Department"
          allLabel="All departments"
          options={departments}
          value={values.department_id}
          onChange={(department_id) => set({ department_id })}
        />
      </FilterBar>

      <BalanceTable
        rows={list.items}
        loading={list.isLoading}
        emptyText={
          list.error ? (
            <>
              Could not load the allowances: {list.error} <RetryButton onClick={list.reload} />
            </>
          ) : (
            <NoResults filters={filters}>No employees yet.</NoResults>
          )
        }
        onEdit={open}
      />

      <Pagination
        currentPage={list.page}
        totalItems={list.total}
        itemsPerPage={PAGE_SIZE}
        onPageChange={list.setPage}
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
