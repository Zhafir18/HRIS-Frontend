import { useState } from "react";
import Swal from "sweetalert2";
import Modal from "../ui/Modal";
import { TextField, SelectField, TextareaField } from "../ui/Field";
import Button from "../ui/Button";
import useTaskStore, { errorMessage } from "../../store/TaskStore";

export default function TaskFormModal({ task, members, onClose, onSaved }) {
  const saveTask = useTaskStore((s) => s.saveTask);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    assignee_id: task?.assigneeActive ? task.assignee.id : "",
    priority: task?.priority || "medium",
    due_date: task?.due_date || "",
  });
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveTask(task?.id || null, { ...form, due_date: form.due_date || null });
      onSaved();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not save task", text: errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} isBusy={saving} title={task ? "Edit task" : "New task"}>
      <form onSubmit={submit} className="space-y-4">
        <TextField id="task-title" label="Title" data-autofocus required maxLength={150} value={form.title} onChange={update("title")} />
        <TextareaField id="task-description" label="Description" rows={3} value={form.description} onChange={update("description")} />
        <SelectField id="task-assignee" label="Assignee" required value={form.assignee_id} onChange={update("assignee_id")}>
          <option value="">Select member</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.username}</option>
          ))}
        </SelectField>
        <div className="grid grid-cols-2 gap-3">
          <SelectField id="task-priority" label="Priority" value={form.priority} onChange={update("priority")}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </SelectField>
          <TextField id="task-due-date" label="Due date" type="date" value={form.due_date} onChange={update("due_date")} />
        </div>
        <div className="flex gap-2 pt-1">
          <Button variant="secondary" className="flex-1" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" loading={saving} className="flex-1">{task ? "Save changes" : "Create task"}</Button>
        </div>
      </form>
    </Modal>
  );
}
