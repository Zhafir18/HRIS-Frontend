import { useEffect, useState } from "react";
import useAdminStore from "../../store/AdminStore";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Swal from "sweetalert2";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import { TextField, TextareaField } from "../../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

export default function Departments() {
  const { departments, fetchDepartments, createDepartment, updateDepartment, deleteDepartment, loading } = useAdminStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });

  useEffect(() => {
    fetchDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openModal = (dept = null) => {
    if (dept) {
      setSelectedDept(dept);
      setFormData({ name: dept.name, description: dept.description || "" });
    } else {
      setSelectedDept(null);
      setFormData({ name: "", description: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedDept) {
        await updateDepartment(selectedDept.id, formData);
      } else {
        await createDepartment(formData);
      }
      fetchDepartments();
      setIsModalOpen(false);
      Swal.fire({
        icon: "success",
        title: selectedDept ? "Department updated" : "Department created",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Something went wrong",
        text: err.response?.data?.message || "Failed to save department",
      });
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete this department?",
      text: "Employees in this department will lose their association.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#565651",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await deleteDepartment(id);
      fetchDepartments();
      Swal.fire({
        icon: "success",
        title: "Department deleted",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: err.response?.data?.message || "Failed to delete department",
      });
    }
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Departments"
          description="Group employees by function or division."
        >
          <Button onClick={() => openModal()}>Add department</Button>
        </PageHeader>

        <TableWrapper>
          <THead>
            <TH>Name</TH>
            <TH>Description</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {departments.length > 0 ? (
              departments.map((dept) => (
                <TR key={dept.id}>
                  <TD className="font-medium text-ink-900">{dept.name}</TD>
                  <TD className="max-w-md truncate">
                    {dept.description || "—"}
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openModal(dept)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(dept.id)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={3}>No departments yet.</EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedDept ? "Edit department" : "Add department"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <TextField
              id="dept-name"
              label="Department name"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />

            <TextareaField
              id="dept-description"
              label="Description"
              rows={4}
              placeholder="What does this team do?"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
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
                {selectedDept ? "Save changes" : "Create department"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
