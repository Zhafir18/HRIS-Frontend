import { useEffect, useState } from "react";
import useSalaryStore from "../../store/SalaryStore";
import useAdminStore from "../../store/AdminStore";
import { errorMessage } from "../../store/TaskStore";
import Wrapper from "../../components/layouts/Wrapper";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/ui/Pagination";
import Swal from "sweetalert2";
import PageHeader from "../../components/ui/PageHeader";
import { StatusBadge } from "../../components/ui/Badge";
import { TextField, SelectField } from "../../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const emptyForm = () => ({
  user_id: "",
  amount: "",
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),
  status: "PENDING",
});

const formatCurrency = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function ManageSalary() {
  const { salaries, fetchSalaries, createSalary, updateSalaryStatus, deleteSalary, loading } = useSalaryStore();
  const { userOptions, fetchUserOptions } = useAdminStore();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState(emptyForm());

  useEffect(() => {
    fetchSalaries(currentPage, itemsPerPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  useEffect(() => {
    fetchUserOptions().catch((err) =>
      Swal.fire({ icon: "error", title: "Could not load employees", text: errorMessage(err) }),
    );
  }, [fetchUserOptions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createSalary({
        ...formData,
        amount: parseFloat(formData.amount),
        month: parseInt(formData.month),
        year: parseInt(formData.year),
      });
      setIsModalOpen(false);
      fetchSalaries(currentPage, itemsPerPage);
      setFormData(emptyForm());
      Swal.fire({
        icon: "success",
        title: "Salary record created",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not create record",
        text: err.response?.data?.message || "Please try again.",
      });
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateSalaryStatus(id, status);
      fetchSalaries(currentPage, itemsPerPage);
      Swal.fire({
        icon: "success",
        title: `Marked as ${status.toLowerCase()}`,
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not update status",
        text: err.response?.data?.message || "Please try again.",
      });
    }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({
      title: "Delete this record?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#565651",
      reverseButtons: true,
    });

    if (!res.isConfirmed) return;

    try {
      await deleteSalary(id);
      fetchSalaries(currentPage, itemsPerPage);
      Swal.fire({
        icon: "success",
        title: "Record removed",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not delete record",
        text: err.response?.data?.message || "Please try again.",
      });
    }
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Salaries"
          description="Issue salary slips and track payments."
        >
          <Button onClick={() => setIsModalOpen(true)}>Create salary slip</Button>
        </PageHeader>

        <TableWrapper>
          <THead>
            <TH>Employee</TH>
            <TH>Period</TH>
            <TH className="text-right">Amount</TH>
            <TH>Status</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {salaries.items.length > 0 ? (
              salaries.items.map((salary) => (
                <TR key={salary.id}>
                  <TD>
                    <div className="font-medium text-ink-900">
                      {salary.user?.username}
                    </div>
                    <div className="text-xs text-ink-500">
                      {salary.user?.email}
                    </div>
                  </TD>
                  <TD className="whitespace-nowrap">
                    {MONTHS[salary.month - 1]} {salary.year}
                  </TD>
                  <TD className="text-right font-medium tabular-nums text-ink-900">
                    {formatCurrency(salary.amount)}
                  </TD>
                  <TD>
                    <StatusBadge status={salary.status} />
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      {salary.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(salary.id, "PAID")}
                          className="rounded-md px-2.5 py-1 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50"
                        >
                          Mark paid
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(salary.id)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={5} loading={loading}>
                No salary records yet.
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Pagination
          currentPage={currentPage}
          totalItems={salaries.total}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Create salary slip"
          description="The slip starts as pending until it is paid."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <SelectField
              id="employee"
              label="Employee"
              required
              value={formData.user_id}
              onChange={(e) =>
                setFormData({ ...formData, user_id: e.target.value })
              }
            >
              <option value="">Select employee</option>
              {userOptions.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} ({u.email})
                </option>
              ))}
            </SelectField>

            <TextField
              id="amount"
              label="Amount (IDR)"
              type="number"
              required
              placeholder="e.g. 5000000"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
            />

            <div className="grid grid-cols-2 gap-3">
              <SelectField
                id="month"
                label="Month"
                value={formData.month}
                onChange={(e) =>
                  setFormData({ ...formData, month: e.target.value })
                }
              >
                {MONTHS.map((month, i) => (
                  <option key={month} value={i + 1}>
                    {month}
                  </option>
                ))}
              </SelectField>

              <TextField
                id="year"
                label="Year"
                type="number"
                value={formData.year}
                onChange={(e) =>
                  setFormData({ ...formData, year: e.target.value })
                }
              />
            </div>

            <div className="flex gap-2 pt-1">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading} className="flex-1">
                Create record
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
