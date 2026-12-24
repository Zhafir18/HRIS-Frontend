import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "../../api/axios";
import usePagedList from "../../api/usePagedList";
import AnnouncementList from "../../components/announcements/AnnouncementList";
import Wrapper from "../../components/layouts/Wrapper";
import Button from "../../components/ui/Button";
import confirmDialog, { confirmDiscard } from "../../components/ui/confirmDialog";
import { SelectField, TextareaField, TextField } from "../../components/ui/Field";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import useAdminStore from "../../store/AdminStore";
import { errorMessage } from "../../store/TaskStore";

const PAGE_SIZE = 10;
const EMPTY_FORM = { title: "", body: "", department_id: "" };

export default function Announcements() {
  const { departments, fetchDepartments } = useAdminStore();
  const list = usePagedList("/announcements/admin", PAGE_SIZE);
  const [form, setForm] = useState(null); // null = closed
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchDepartments().catch((err) =>
      Swal.fire({ icon: "error", title: "Could not load departments", text: errorMessage(err) }),
    );
  }, [fetchDepartments]);

  const closeModal = async () => {
    const isEdited = Object.keys(EMPTY_FORM).some((name) => form[name] !== EMPTY_FORM[name]);
    if (isEdited && !(await confirmDiscard("Discard this announcement?"))) return;
    setForm(null);
  };
  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.post("/announcements", {
        title: form.title.trim(),
        body: form.body.trim(),
        department_id: form.department_id || undefined,
      });
      setForm(null);
      list.setPage(1);
      list.reload();
      Swal.fire({ icon: "success", title: "Announcement posted", timer: 1500, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not post the announcement", text: errorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (item) => {
    const isSure = await confirmDialog({
      title: "Delete this announcement?",
      text: `"${item.title}" will be gone for everyone.`,
      confirmText: "Delete",
    });
    if (!isSure) return;
    try {
      await api.delete(`/announcements/${item.id}`);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not delete the announcement", text: errorMessage(err) });
    }
    list.reload();
  };

  return (
    <Wrapper>
      <div className="space-y-6">
        <PageHeader title="Announcements" description="Everyone who can see an announcement is notified.">
          <Button onClick={() => setForm(EMPTY_FORM)}>New announcement</Button>
        </PageHeader>

        <div className="surface overflow-hidden">
          <AnnouncementList
            list={list}
            emptyText="No announcements yet."
            renderAction={(item) => (
              <button
                type="button"
                onClick={() => remove(item)}
                aria-label={`Delete ${item.title}`}
                className="-my-1 shrink-0 rounded-md px-2.5 py-1 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
              >
                Delete
              </button>
            )}
          />
          <Pagination
            currentPage={list.page}
            totalItems={list.total}
            itemsPerPage={PAGE_SIZE}
            onPageChange={list.setPage}
          />
        </div>

        <Modal
          isOpen={Boolean(form)}
          onClose={closeModal}
          isBusy={isSaving}
          title="New announcement"
          description="Plain text. It cannot be edited after posting."
          maxWidth="max-w-lg"
        >
          {form && (
            <form onSubmit={save} className="space-y-4">
              <SelectField id="announcement-department" label="For" {...field("department_id")}>
                <option value="">Everyone</option>
                {departments.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </SelectField>
              <TextField id="announcement-title" label="Title" required maxLength={150} {...field("title")} />
              <TextareaField
                id="announcement-body"
                label="Text"
                required
                rows={8}
                maxLength={5000}
                {...field("body")}
              />
              <div className="flex gap-2 pt-1">
                <Button variant="secondary" className="flex-1" onClick={closeModal} disabled={isSaving}>
                  Cancel
                </Button>
                <Button type="submit" loading={isSaving} className="flex-1">
                  Post
                </Button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    </Wrapper>
  );
}
