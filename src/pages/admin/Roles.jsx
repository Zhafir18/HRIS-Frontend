import Pagination from "../../components/ui/Pagination";
import Modal from "../../components/ui/Modal";
import { useEffect, useState } from "react";
import useAdminStore from "../../store/AdminStore";
import Button from "../../components/ui/Button";
import Swal from "sweetalert2";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import { TextField, TextareaField } from "../../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

export default function Roles() {
  const { roles, fetchRoles, createRole, updateRole, deleteRole, loading } =
    useAdminStore();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });

  useEffect(() => {
    fetchRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openModal = (role = null) => {
    if (role) {
      setSelectedRole(role);
      setFormData({ name: role.name, description: role.description || "" });
    } else {
      setSelectedRole(null);
      setFormData({ name: "", description: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (selectedRole) {
        await updateRole(selectedRole.id, formData);
      } else {
        await createRole(formData);
      }
      await fetchRoles();
      setIsModalOpen(false);
      Swal.fire({
        icon: "success",
        title: selectedRole ? "Role updated" : "Role created",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Something went wrong",
        text: err.response?.data?.message || "Error saving role",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete this role?",
      text: "This action cannot be undone.",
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
      await deleteRole(id);
      await fetchRoles();
      // If the last row of the final page was removed, step back a page.
      const remaining = useAdminStore.getState().roles.length;
      const lastPage = Math.max(1, Math.ceil(remaining / itemsPerPage));
      if (currentPage > lastPage) setCurrentPage(lastPage);
      Swal.fire({
        icon: "success",
        title: "Role deleted",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: err.response?.data?.message || "Failed to delete role.",
      });
    }
  };

  const visibleRoles = roles.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Roles"
          description="Define access levels available to employees."
        >
          <Button onClick={() => openModal()}>Add role</Button>
        </PageHeader>

        <TableWrapper>
          <THead>
            <TH>Name</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {visibleRoles.length > 0 ? (
              visibleRoles.map((role) => (
                 <TR key={role.id}>
                  <TD>
                    <div className="font-medium text-ink-900">
                      {role.name}
                    </div>
                    {role.description && (
                      <div className="mt-0.5 text-xs text-ink-500">
                        {role.description}
                      </div>
                    )}
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openModal(role)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(role.id)}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <EmptyRow colSpan={2} loading={loading}>No roles yet.</EmptyRow>
            )}
          </TBody>
        </TableWrapper>

        <Pagination
          currentPage={currentPage}
          totalItems={roles.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          isBusy={isSaving}
          title={selectedRole ? "Edit role" : "Add role"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <TextField
              id="role-name"
              label="Role name"
              required
              placeholder="e.g. Admin, Manager, Employee"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />

            <TextareaField
              id="role-description"
              label="Description"
              rows={3}
              placeholder="What can this role do?"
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
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isSaving} className="flex-1">
                {selectedRole ? "Save changes" : "Create role"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
