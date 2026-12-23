import { useCallback, useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { SelectField } from "../ui/Field";
import useTaskStore, { STATUSES, errorMessage, formatDate } from "../../store/TaskStore";

export default function TaskDetailModal({ taskId, isHead, userId, onClose, onEdit, onChanged }) {
  const { fetchTask, addComment, deleteTask, moveTask } = useTaskStore();
  const [task, setTask] = useState(null);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [changing, setChanging] = useState(false);
  const [loadError, setLoadError] = useState("");
  const latestRequest = useRef(0);
  const fail = (err) => Swal.fire({ icon: "error", title: "Something went wrong", text: errorMessage(err) });

  // Only the latest request may write; closing the modal discards pending ones.
  const load = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const data = await fetchTask(taskId);
      if (request !== latestRequest.current) return;
      setTask(data);
      setLoadError("");
    } catch (err) {
      if (request === latestRequest.current) setLoadError(errorMessage(err));
    }
  }, [fetchTask, taskId]);

  useEffect(() => {
    const requests = latestRequest;
    load();
    return () => {
      requests.current++;
    };
  }, [load]);

  if (!task) {
    return loadError ? (
      <Modal isOpen onClose={onClose} title="Task">
        <p className="text-sm text-rose-600">{loadError}</p>
      </Modal>
    ) : null;
  }

  const own = task.assignee?.id === userId && task.assigneeActive && task.status !== "done";
  const options = isHead ? STATUSES : STATUSES.filter((s) => s.value !== "done");

  const changeStatus = async (e) => {
    setChanging(true);
    try {
      await moveTask(task.id, e.target.value);
    } catch (err) {
      fail(err);
    }
    // Also after a failure: a 409 means this copy of the task is out of date.
    await load();
    setChanging(false);
  };

  const send = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await addComment(task.id, body);
      setBody("");
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setSending(false);
    }
  };

  const remove = async () => {
    const result = await Swal.fire({
      title: "Delete this task?",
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
      await deleteTask(task.id);
      onChanged();
      onClose();
    } catch (err) {
      fail(err);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={task.title} maxWidth="max-w-lg">
      <div className="space-y-5 text-sm">
        {loadError && <p className="text-rose-600">{loadError}</p>}
        <p className="whitespace-pre-wrap break-words text-ink-700">{task.description || "No description."}</p>
        <dl className="space-y-1.5 rounded-lg bg-ink-50 p-3">
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">Assignee</dt>
            <dd className="font-medium text-ink-900">{task.assignee?.username || "—"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">Priority</dt>
            <dd className="capitalize text-ink-900">{task.priority}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-ink-500">Due date</dt>
            <dd className="text-ink-900">{task.due_date ? formatDate(task.due_date) : "No due date"}</dd>
          </div>
        </dl>
        <SelectField
          id="task-status"
          label="Status"
          className="disabled:cursor-not-allowed disabled:opacity-60"
          value={task.status}
          disabled={changing || (!isHead && !own)}
          onChange={changeStatus}
        >
          {(isHead || own ? options : STATUSES).map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </SelectField>

        {isHead && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => onEdit(task)}>Edit</Button>
            <Button variant="danger" onClick={remove}>Delete</Button>
          </div>
        )}

        <div className="space-y-3 border-t border-ink-200 pt-4">
          <h4 className="font-semibold text-ink-900">Comments</h4>
          {task.comments.map((c) => (
            <div key={c.id}>
              <p className="text-xs text-ink-500">{c.user?.username} · {new Date(c.created_at).toLocaleString()}</p>
              <p className="mt-0.5 whitespace-pre-wrap break-words text-ink-700">{c.body}</p>
            </div>
          ))}
          <form onSubmit={send} className="flex gap-2">
            <Input
              className="min-w-0 flex-1"
              maxLength={2000}
              placeholder="Write a comment"
              aria-label="Write a comment"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <Button type="submit" loading={sending}>Send</Button>
          </form>
        </div>
      </div>
    </Modal>
  );
}
