import { useCallback, useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import useTaskStore, { STATUSES, errorMessage } from "../../store/TaskStore";

export default function TaskDetailModal({ taskId, isHead, userId, onClose, onEdit, onChanged }) {
  const { fetchTask, addComment, deleteTask, moveTask } = useTaskStore();
  const [task, setTask] = useState(null);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [changing, setChanging] = useState(false);
  const [loadError, setLoadError] = useState("");
  const latestRequest = useRef(0);
  const fail = (err) => Swal.fire("Error", errorMessage(err), "error");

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
    <Modal isOpen onClose={onClose} title={task.title}>
      <div className="space-y-4 text-left text-sm max-h-[70vh] overflow-y-auto">
        {loadError && <p className="text-rose-600">{loadError}</p>}
        <p className="text-slate-600 whitespace-pre-wrap">{task.description || "No description."}</p>
        <p className="text-slate-500">
          {task.assignee?.username} · {task.priority} priority · {task.due_date ? `due ${task.due_date}` : "no due date"}
        </p>
        <select
          aria-label="Status"
          className="w-full px-4 py-2 border border-gray-200 rounded-xl disabled:opacity-60"
          value={task.status}
          disabled={changing || (!isHead && !own)}
          onChange={changeStatus}
        >
          {(isHead || own ? options : STATUSES).map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        {isHead && (
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => onEdit(task)}>Edit</Button>
            <Button variant="danger" onClick={remove}>Delete</Button>
          </div>
        )}

        <div className="border-t border-gray-100 pt-3 space-y-3">
          <h4 className="font-bold text-slate-700">Comments</h4>
          {task.comments.map((c) => (
            <div key={c.id}>
              <p className="text-xs text-slate-400">{c.user?.username} · {new Date(c.created_at).toLocaleString()}</p>
              <p className="text-slate-700 whitespace-pre-wrap break-words">{c.body}</p>
            </div>
          ))}
          <form onSubmit={send} className="flex gap-2">
            <input
              className="flex-1 px-3 py-2 border border-gray-200 rounded-xl outline-none"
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
