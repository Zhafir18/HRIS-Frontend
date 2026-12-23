import { useState } from "react";
import Swal from "sweetalert2";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import useTaskStore, { errorMessage } from "../../store/TaskStore";

const field = "w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20";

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
      Swal.fire("Error", errorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={task ? "Edit Task" : "New Task"}>
      <form onSubmit={submit} className="space-y-4 text-left max-h-[70vh] overflow-y-auto">
        <Input required maxLength={150} placeholder="Title" aria-label="Title" value={form.title} onChange={update("title")} />
        <textarea className={field} rows="3" placeholder="Description" aria-label="Description" value={form.description} onChange={update("description")} />
        <select required className={field} aria-label="Assignee" value={form.assignee_id} onChange={update("assignee_id")}>
          <option value="">Assign to...</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.username}</option>
          ))}
        </select>
        <select className={field} aria-label="Priority" value={form.priority} onChange={update("priority")}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <Input type="date" aria-label="Due date" value={form.due_date} onChange={update("due_date")} />
        <Button type="submit" loading={saving} className="w-full">{task ? "Save Changes" : "Create Task"}</Button>
      </form>
    </Modal>
  );
}
