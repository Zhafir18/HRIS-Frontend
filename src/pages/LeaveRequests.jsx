import { useEffect, useState } from "react";
import useLeaveStore from "../store/LeaveStore";
import Wrapper from "../components/layouts/Wrapper";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Pagination from "../components/ui/Pagination";
import Swal from "sweetalert2";
import PageHeader from "../components/ui/PageHeader";
import Badge, { StatusBadge } from "../components/ui/Badge";
import { TextField, SelectField, TextareaField } from "../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../components/ui/Table";

const LEAVE_TYPES = {
  ANNUAL: "Annual leave",
  SICK: "Sick leave",
  UNPAID: "Unpaid leave",
  OTHER: "Other",
};

export default function LeaveRequests() {
  const { myLeaves, fetchMyLeaves, applyLeave, deleteLeave, loading } =
    useLeaveStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [formData, setFormData] = useState({
    start_date: "",
    end_date: "",
    type: "ANNUAL",
    reason: "",
  });

  useEffect(() => {
    fetchMyLeaves(currentPage, itemsPerPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await applyLeave(formData);
      setIsModalOpen(false);
      fetchMyLeaves(currentPage, itemsPerPage);
      setFormData({ start_date: "", end_date: "", type: "ANNUAL", reason: "" });
      Swal.fire({
        icon: "success",
        title: "Request submitted",
        text: "Your manager will review it shortly.",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not submit request",
        text: err.response?.data?.message || "Please try again.",
      });
    }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({
      title: "Cancel this request?",
      text: "You can only cancel requests that are still pending.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Cancel request",
      cancelButtonText: "Keep it",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#565651",
      reverseButtons: true,
    });

    if (!res.isConfirmed) return;

    try {
      await deleteLeave(id);
      fetchMyLeaves(currentPage, itemsPerPage);
      Swal.fire({
        icon: "success",
        title: "Request cancelled",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not cancel",
        text: err.response?.data?.message || "Please try again.",
      });
    }
  };

  const formatDate = (value) =>
    new Date(value).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="My leave requests"
          description="Submit time off and track approval status."
        >
          <Button onClick={() => setIsModalOpen(true)}>Request leave</Button>
        </PageHeader>

        <TableWrapper>
          <THead>
            <TH>Type</TH>
            <TH>Dates</TH>
            <TH>Reason</TH>
            <TH>Status</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {myLeaves.items.length > 0 ? (
              myLeaves.items.map((leave) => (
                <TR key={leave.id}>
                  <TD>
                    <Badge tone="neutral">
                      {LEAVE_TYPES[leave.type] || leave.type}
                    </Badge>
                  </TD>
                  <TD className="whitespace-nowrap">
                    {formatDate(leave.start_date)} – {formatDate(leave.end_date)}
                  </TD>
                  <TD className="max-w-xs truncate" title={leave.reason}>
                    {leave.reason}
                  </TD>
                  <TD>
                    <StatusBadge status={leave.status} />
                  </TD>
                  <TD>
                    <div className="flex justify-end">
                      {leave.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(leave.id)}
                          className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-xs text-ink-400">—</span>
                      )}
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={5}>
                {loading ? "Loading…" : "You have no leave requests yet."}
              </EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Pagination
          currentPage={currentPage}
          totalItems={myLeaves.total}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Request leave"
          description="Fill in the dates and a short reason."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <TextField
                id="start_date"
                label="Start date"
                type="date"
                required
                value={formData.start_date}
                onChange={(e) =>
                  setFormData({ ...formData, start_date: e.target.value })
                }
              />
              <TextField
                id="end_date"
                label="End date"
                type="date"
                required
                min={formData.start_date || undefined}
                value={formData.end_date}
                onChange={(e) =>
                  setFormData({ ...formData, end_date: e.target.value })
                }
              />
            </div>

            <SelectField
              id="leave-type"
              label="Leave type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="ANNUAL">Annual leave</option>
              <option value="SICK">Sick leave</option>
              <option value="UNPAID">Unpaid leave</option>
              <option value="OTHER">Other</option>
            </SelectField>

            <TextareaField
              id="reason"
              label="Reason"
              required
              rows={4}
              placeholder="Briefly explain the reason for your leave"
              value={formData.reason}
              onChange={(e) =>
                setFormData({ ...formData, reason: e.target.value })
              }
            />

            <div className="flex gap-2 pt-1">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading} className="flex-1">
                Submit request
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
