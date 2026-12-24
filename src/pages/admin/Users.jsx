import Pagination from "../../components/ui/Pagination";
import EmployeeProfilePanel from "../../components/profile/EmployeeProfilePanel";
import Modal from "../../components/ui/Modal";
import { useEffect, useState } from "react";
import usePagedList from "../../api/usePagedList";
import FilterBar from "../../components/filters/FilterBar";
import FilterSelect from "../../components/filters/FilterSelect";
import NoResults from "../../components/filters/NoResults";
import { ID, TEXT, choice } from "../../components/filters/filterFields";
import useFilters from "../../components/filters/useFilters";
import { CONTRACT_FILTERS, contractColor, contractTimeLeft } from "../../components/profile/contract";
import RetryButton from "../../components/ui/RetryButton";
import { formatDate } from "../../store/TaskStore";
import useAdminStore from "../../store/AdminStore";
import Button from "../../components/ui/Button";
import Swal from "sweetalert2";
import Wrapper from "../../components/layouts/Wrapper";
import PageHeader from "../../components/ui/PageHeader";
import Badge from "../../components/ui/Badge";
import { TextField, SelectField, PasswordField } from "../../components/ui/Field";
import { TableWrapper, THead, TH, TBody, TR, TD, EmptyRow } from "../../components/ui/Table";

const PAGE_SIZE = 10;

const FILTERS = { search: TEXT, department_id: ID, roleId: ID, contract: choice(CONTRACT_FILTERS) };

const toOptions = (rows) => rows.map(({ id, name }) => ({ value: id, label: name }));

function ContractEnd({ date }) {
  return (
    <>
      <span className="whitespace-nowrap">{formatDate(date)}</span>
      <span className={`block whitespace-nowrap text-xs ${contractColor(date)}`}>{contractTimeLeft(date)}</span>
    </>
  );
}

const CONFIRM_BASE = {
  showCancelButton: true,
  cancelButtonText: "Cancel",
  confirmButtonColor: "#e11d48",
  cancelButtonColor: "#565651",
  reverseButtons: true,
};

export default function Users() {
  const { roles, departments, fetchRoles, fetchDepartments, createUser, updateUser, deleteUser } = useAdminStore();
  const filters = useFilters(FILTERS);
  const { values, set } = filters;
  const list = usePagedList("/users", PAGE_SIZE, filters.params, filters.paging);
  const { reload } = list;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsOf, setDetailsOf] = useState(null);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role_id: "",
    department_id: "",
  });

  useEffect(() => {
    fetchRoles();
    fetchDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeDetails = () => {
    setDetailsOf(null);
    reload(); // the contract may have changed
  };

  const openModal = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        username: user.username,
        email: user.email,
        role_id: user.role_id || "",
        department_id: user.department_id || "",
        password: "",
      });
    } else {
      setSelectedUser(null);
      setFormData({ username: "", email: "", password: "", role_id: "", department_id: "" });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(selectedUser);
    // API menolak string kosong: departemen kosong dikirim null, password kosong tidak dikirim.
    const { password, ...rest } = formData;
    const payload = {
      ...rest,
      department_id: formData.department_id || null,
      ...(password && { password }),
    };
    setIsSaving(true);
    try {
      if (isEdit) {
        await updateUser(selectedUser.id, payload);
      } else {
        await createUser(payload);
      }
      if (!isEdit) list.setPage(1); // a new user belongs on the first page
      reload();
      setIsModalOpen(false);
      Swal.fire({
        icon: "success",
        title: selectedUser ? "Changes saved" : "User created",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Something went wrong",
        text: err.response?.data?.message || "Failed to save user data.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      ...CONFIRM_BASE,
      title: "Delete this user?",
      text: "This action cannot be undone.",
      icon: "warning",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteUser(id);
      reload();
      Swal.fire({
        icon: "success",
        title: "User deleted",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: err.response?.data?.message || "Failed to delete user.",
      });
    }
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader
          title="Employees"
          description="Manage accounts, roles, and access."
        >
          <Button onClick={() => openModal()}>Add user</Button>
        </PageHeader>

        <FilterBar filters={filters} list={list} unit={["employee", "employees"]} searchLabel="Search name or email">
          <FilterSelect
            label="Department"
            allLabel="All departments"
            options={toOptions(departments)}
            value={values.department_id}
            onChange={(department_id) => set({ department_id })}
          />
          <FilterSelect
            label="Role"
            allLabel="All roles"
            options={toOptions(roles)}
            value={values.roleId}
            onChange={(roleId) => set({ roleId })}
          />
          <FilterSelect
            label="Contract"
            allLabel="All contracts"
            options={CONTRACT_FILTERS}
            value={values.contract}
            onChange={(contract) => set({ contract })}
          />
        </FilterBar>

        <TableWrapper>
          <THead>
            <TH>Username</TH>
            <TH>Email</TH>
            <TH>Role</TH>
            <TH className="hidden lg:table-cell">Contract</TH>
            <TH className="text-right">Actions</TH>
          </THead>
          <TBody>
            {list.items.length > 0 ? (
              list.items.map((user) => (
                <TR key={user.id}>
                  <TD>
                    <div className="font-medium text-ink-900">{user.username}</div>
                    {user.contract_end && (
                      <div className="mt-1 text-xs text-ink-600 lg:hidden">
                        Contract: <ContractEnd date={user.contract_end} />
                      </div>
                    )}
                  </TD>
                  <TD>{user.email}</TD>
                  <TD>
                    <Badge tone="brand">{user.role?.name || "No role"}</Badge>
                  </TD>
                  <TD className="hidden lg:table-cell">
                    {user.contract_end ? <ContractEnd date={user.contract_end} /> : "—"}
                  </TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailsOf(user)}
                        aria-label={`Details of ${user.username}`}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-100"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openModal(user)}
                        aria-label={`Edit ${user.username}`}
                        className="rounded-md px-2.5 py-1 text-sm font-medium text-brand-600 transition-colors hover:bg-brand-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user.id)}
                        aria-label={`Delete ${user.username}`}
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
                    Could not load the employees: {list.error} <RetryButton onClick={reload} />
                  </>
                ) : (
                  <NoResults filters={filters}>No employees yet.</NoResults>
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

        {detailsOf && <EmployeeProfilePanel user={detailsOf} onClose={closeDetails} />}

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          isBusy={isSaving}
          title={selectedUser ? "Edit user" : "Add user"}
          description={
            selectedUser
              ? "Update account details and access level."
              : "Create a new account for a team member."
          }
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <TextField
              id="username"
              name="username"
              label="Username"
              required
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
            />

            <TextField
              id="email"
              name="email"
              label="Email"
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />

            <PasswordField
              id="password"
              name="password"
              label={selectedUser ? "New password (optional)" : "Password"}
              hint={
                selectedUser
                  ? "Leave blank to keep the current password."
                  : undefined
              }
              required={!selectedUser}
              placeholder={
                selectedUser ? "Leave blank to keep current" : "Enter password"
              }
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />

            <SelectField
              id="role"
              name="role_id"
              label="Role"
              required
              value={formData.role_id}
              onChange={(e) =>
                setFormData({ ...formData, role_id: e.target.value })
              }
            >
              <option value="">Select role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </SelectField>

            <SelectField
              id="department"
              name="department_id"
              label="Department"
              value={formData.department_id}
              onChange={(e) =>
                setFormData({ ...formData, department_id: e.target.value })
              }
            >
              <option value="">No department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </SelectField>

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
                {selectedUser ? "Save changes" : "Create user"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </Wrapper>
  );
}
