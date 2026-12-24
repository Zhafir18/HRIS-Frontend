import { useEffect, useRef, useState } from "react";
import useAdminStore from "../../store/AdminStore";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import Swal from "sweetalert2";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import { TextField, SelectField, TextareaField } from "../../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";
import api from "../../api/axios";

export default function Departments() {
  const { departments, fetchDepartments, createDepartment, updateDepartment, deleteDepartment, loading } = useAdminStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [members, setMembers] = useState([]);
  const modalRequest = useRef(0);

  useEffect(() => {
    fetchDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only the latest open may write: a slow members response for another
  // department must not overwrite the form that is on screen.
  const openModal = async (dept = null) => {
    const request = ++modalRequest.current;
    setMembers([]);
    setSelectedDept(dept);
    setFormData({ name: dept?.name || "", description: dept?.description || "" });
    if (dept) {
      try {
        const res = await api.get(`/departments/${dept.id}/members`);
        if (request !== modalRequest.current) return;
        const list = res.data.data || [];
        setMembers(list);
        const headId = list.some((m) => m.id === dept.head_id) ? dept.head_id : "";
        setFormData((prev) => ({ ...prev, head_id: headId }));
      } catch (err) {
        if (request !== modalRequest.current) return;
        Swal.fire({
          icon: "error",
          title: "Something went wrong",
          text: err.response?.data?.message || "Failed to load department members",
        });
        return;
      }
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    modalRequest.current++;
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (selectedDept) {
        await updateDepartment(selectedDept.id, {
          ...formData,
          head_id: formData.head_id || null,
        });
      } else {
        await createDepartment(formData);
      }
      fetchDepartments();
      closeModal();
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
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete this department?",
      text: "A department that still has users or tasks cannot be deleted. Deletion cannot be undone.",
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
              <EmptyRow colSpan={3} loading={loading}>No departments yet.</EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Modal
          isOpen={isModalOpen}
          onClose={closeModal}
          isBusy={isSaving}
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

            {selectedDept && (
              <SelectField
                id="dept-head"
                label="Department head"
                hint="Only members of this department can be its head."
                value={formData.head_id || ""}
                onChange={(e) =>
                  setFormData({ ...formData, head_id: e.target.value })
                }
              >
                <option value="">No head</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.username}
                  </option>
                ))}
              </SelectField>
            )}

            <div className="flex gap-2 pt-1">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={closeModal}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isSaving} className="flex-1">
                {selectedDept ? "Save changes" : "Create department"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
