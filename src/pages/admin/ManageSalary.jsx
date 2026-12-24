import { useCallback, useEffect, useState } from "react";
import usePagedList from "../../api/usePagedList";
import FilterBar from "../../components/filters/FilterBar";
import FilterSelect from "../../components/filters/FilterSelect";
import NoResults from "../../components/filters/NoResults";
import { ID, TEXT, choice } from "../../components/filters/filterFields";
import useDepartmentOptions from "../../components/filters/useDepartmentOptions";
import useFilters from "../../components/filters/useFilters";
import { recentMonths } from "../../components/attendance/workHours";
import useSalaryStore from "../../store/SalaryStore";
import useAdminStore from "../../store/AdminStore";
import { errorMessage } from "../../store/TaskStore";
import Wrapper from "../../components/layouts/Wrapper";
import { formatCurrency } from "../../components/salary/money";
import BulkPayslipForm from "../../components/salary/BulkPayslipForm";
import PayrollSettings from "../../components/salary/PayrollSettings";
import { monthLabel, periodLabel, splitMonth } from "../../components/salary/payslip";
import PayslipForm from "../../components/salary/PayslipForm";
import PayslipPanel from "../../components/salary/PayslipPanel";
import Button from "../../components/ui/Button";
import confirmDialog from "../../components/ui/confirmDialog";
import Pagination from "../../components/ui/Pagination";
import Swal from "sweetalert2";
import RetryButton from "../../components/ui/RetryButton";
import PageHeader from "../../components/ui/PageHeader";
import { StatusBadge } from "../../components/ui/Badge";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

const PAGE_SIZE = 8;
const MONTHS_BACK = 24;

const STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
];

const nameOf = ({ user, year, month }) => `payslip of ${user?.username}, ${periodLabel(year, month)}`;

export default function ManageSalary() {
  const { updateSalaryStatus, deleteSalary } = useSalaryStore();
  const { userOptions, userOptionsError, fetchUserOptions } = useAdminStore();
  // Slips can be made one month ahead.
  const [months] = useState(() => recentMonths(MONTHS_BACK, 1).map((value) => ({ value, label: monthLabel(value) })));
  const filters = useFilters({ search: TEXT, month: choice(months), department_id: ID, status: choice(STATUSES) });
  const { values, set } = filters;
  const params = { ...filters.params, ...(values.month && splitMonth(values.month)) };
  const list = usePagedList("/salary", PAGE_SIZE, params, filters.paging);
  const departments = useDepartmentOptions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const closePanel = useCallback(() => setSelected(null), []);

  useEffect(() => {
    fetchUserOptions();
  }, [fetchUserOptions]);

  const showNewest = () => {
    list.setPage(1);
    list.reload();
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateSalaryStatus(id, status);
      Swal.fire({
        icon: "success",
        title: `Marked as ${status.toLowerCase()}`,
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not update status", text: errorMessage(err) });
    }
    list.reload();
  };

  const handleDelete = async (id) => {
    const isSure = await confirmDialog({
      title: "Delete this record?",
      text: "This action cannot be undone.",
      confirmText: "Delete",
    });
    if (!isSure) return;

    try {
      await deleteSalary(id);
      Swal.fire({ icon: "success", title: "Record removed", timer: 1800, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not delete record", text: errorMessage(err) });
    }
    list.reload();
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Salaries"
          description="Issue salary slips and track payments."
        >
          <Button variant="secondary" onClick={() => setIsBulkOpen(true)}>
            Create for a department
          </Button>
          <Button onClick={() => setIsFormOpen(true)}>Create payslip</Button>
        </PageHeader>

        <PayrollSettings />

        <FilterBar filters={filters} list={list} unit={["payslip", "payslips"]} searchLabel="Search name or email">
          <FilterSelect
            label="Month"
            allLabel="All months"
            options={months}
            value={values.month}
            onChange={(month) => set({ month })}
          />
          <FilterSelect
            label="Department"
            allLabel="All departments"
            options={departments}
            value={values.department_id}
            onChange={(department_id) => set({ department_id })}
          />
          <FilterSelect
            label="Status"
            allLabel="Paid and pending"
            options={STATUSES}
            value={values.status}
            onChange={(status) => set({ status })}
          />
        </FilterBar>

        <TableWrapper>
          <THead>
            <TH>Employee</TH>
            <TH>Period</TH>
            <TH className="text-right">Amount</TH>
            <TH>Status</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {list.items.length > 0 ? (
              list.items.map((salary) => (
                <TR key={salary.id}>
                  <TD>
                    <div className="font-medium text-ink-900">
                      {salary.user?.username}
                    </div>
                    <div className="text-xs text-ink-500">
                      {salary.user?.email}
                    </div>
                  </TD>
                  <TD className="whitespace-nowrap">{periodLabel(salary.year, salary.month)}</TD>
                  <TD className="whitespace-nowrap text-right font-medium tabular-nums text-ink-900">
                    {formatCurrency(salary.amount)}
                  </TD>
                  <TD>
                    <StatusBadge status={salary.status} />
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setSelected(salary)}
                        aria-label={`View ${nameOf(salary)}`}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                      >
                        View
                      </button>
                      {salary.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(salary.id, "PAID")}
                          aria-label={`Mark paid: ${nameOf(salary)}`}
                          className="whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
                        >
                          Mark paid
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(salary.id)}
                        aria-label={`Delete ${nameOf(salary)}`}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={5} loading={list.isLoading}>
                {list.error ? (
                  <>
                    Could not load the payslips: {list.error} <RetryButton onClick={list.reload} />
                  </>
                ) : (
                  <NoResults filters={filters}>No salary records yet.</NoResults>
                )}
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Pagination
          currentPage={list.page}
          totalItems={list.total}
          itemsPerPage={PAGE_SIZE}
          onPageChange={list.setPage}
        />

        {selected && <PayslipPanel slip={selected} onClose={closePanel} />}
        {isBulkOpen && <BulkPayslipForm onClose={() => setIsBulkOpen(false)} onSaved={showNewest} />}
        {isFormOpen && (
          <PayslipForm
            employees={userOptions}
            employeesError={userOptionsError}
            onRetryEmployees={fetchUserOptions}
            onClose={() => setIsFormOpen(false)}
            onSaved={() => {
              setIsFormOpen(false);
              showNewest();
            }}
          />
        )}
      </div>
    </Wrapper>
  );
}
